import type {
  ArticleInput,
  ExtractedIncidentCandidate,
  ExtractedIncidentCategory,
  ExtractionResult,
  IncidentExtractorService,
  IncidentReviewStatus,
  LocationPrecision,
  NonIncidentType,
} from "./incident-extraction-types.ts";
import { INDIAN_STATES_AND_UTS, decodeHtmlEntities, stripHtmlTags } from "./safety-news-utils.ts";

/**
 * Conservative Rule-Based Incident Extractor
 *
 * Implements IncidentExtractorService.
 * Designed to extract evidence-backed structured incidents from Indian safety news articles,
 * without hallucinations, speculative coordinates, or fabricated timestamps.
 *
 * Pluggable architecture: Future language model services (e.g. Gemini with structured
 * JSON schema output) can implement IncidentExtractorService and replace or augment this rule-based baseline.
 */
export class RuleBasedIncidentExtractor implements IncidentExtractorService {
  readonly version = "1.0.0";
  readonly extractionMethod = "CONSERVATIVE_RULE_BASED_NLP_V1";

  async extractIncident(article: ArticleInput): Promise<ExtractionResult> {
    const title = decodeHtmlEntities(article.title || "").trim();
    const summary = decodeHtmlEntities(article.summary || "").trim();
    const content = decodeHtmlEntities(article.content || "").trim();

    const fullText = `${title}\n${summary}\n${content}`.trim();
    const rawTextAnalyzedLength = fullText.length;

    // 1. Check for insufficient text content
    if (rawTextAnalyzedLength < 45) {
      return {
        success: false,
        candidate: null,
        insufficientInfoReason:
          "Article text is too short or lacks sufficient narrative detail for incident extraction.",
        rawTextAnalyzedLength,
      };
    }

    // Parse published date
    const articlePublishedAt = article.publishedAt ? new Date(article.publishedAt) : new Date();
    const validPubDate = isNaN(articlePublishedAt.getTime()) ? new Date() : articlePublishedAt;

    // 2. Identify Non-Incident Articles (Opinion, Safety Advice, Statistics, Policy, Unrelated)
    const nonIncidentCheck = this.detectNonIncidentType(title, summary, fullText);
    if (nonIncidentCheck.isNonIncident) {
      return {
        success: false,
        candidate: null,
        insufficientInfoReason: nonIncidentCheck.reason || "Non-incident article.",
        rawTextAnalyzedLength,
      };
    }

    // 3. Extract Incident Category with supporting excerpt
    const categoryInfo = this.extractCategory(title, summary, fullText);
    if (!categoryInfo) {
      return {
        success: false,
        candidate: null,
        insufficientInfoReason:
          "No recognized women's safety or crime against women category detected in article narrative.",
        rawTextAnalyzedLength,
      };
    }

    // 4. Extract Location with Dateline & Police Station / Hospital Disambiguation
    const locationInfo = this.extractLocation(title, summary, fullText, article.locationTag);

    // 5. Extract Temporal Information (Incident Date vs. Publication Date)
    const temporalInfo = this.extractTemporal(fullText, validPubDate);

    // 6. Generate Factual, Non-Graphic, Anonymized Summary
    const nonGraphicSummary = this.generateNonGraphicSummary(
      title,
      summary,
      categoryInfo.category,
      locationInfo.locality || locationInfo.city || locationInfo.state,
    );

    // 7. Compile Review Reasons
    const reviewReasons: string[] = [];

    if (locationInfo.locationPrecision === "UNKNOWN") {
      reviewReasons.push(
        "No explicit incident location found; requires manual geographic identification.",
      );
    } else if (
      locationInfo.locationPrecision === "CITY" ||
      locationInfo.locationPrecision === "STATE"
    ) {
      reviewReasons.push(
        `Broad ${locationInfo.locationPrecision.toLowerCase()}-level location only; specific locality not identified in text.`,
      );
    }

    if (locationInfo.locationIsPoliceOrCourtOnly) {
      reviewReasons.push(
        "Exact crime scene not identified; only police station or court mentioned in text.",
      );
    }

    if (!temporalInfo.incidentDateStart) {
      reviewReasons.push(
        "Incident occurrence date not mentioned in article text; requires verification.",
      );
    } else if (temporalInfo.incidentDateInferred) {
      reviewReasons.push(
        `Incident date was inferred from relative wording ("${temporalInfo.dateWording}").`,
      );
    }

    if (temporalInfo.isHistoricalCase) {
      reviewReasons.push(
        "Article describes a historical court trial or older case from a previous year.",
      );
    }

    // 8. Confidence Score (Heuristic, clearly uncalibrated)
    let confidenceScore = 0.5;
    if (categoryInfo.category !== "OTHER") confidenceScore += 0.15;
    if (locationInfo.locality) confidenceScore += 0.2;
    else if (locationInfo.city) confidenceScore += 0.1;
    if (temporalInfo.incidentDateStart) confidenceScore += 0.15;
    confidenceScore = Math.min(0.9, Number(confidenceScore.toFixed(2)));

    // Initial status: All newly extracted incidents default to PENDING_REVIEW for administrator audit
    let reviewStatus: IncidentReviewStatus = "PENDING_REVIEW";
    if (locationInfo.locationPrecision === "UNKNOWN" && !temporalInfo.incidentDateStart) {
      reviewStatus = "INSUFFICIENT_INFO";
    }

    const candidate: ExtractedIncidentCandidate = {
      category: categoryInfo.category,
      categoryLabel: categoryInfo.label,
      categoryExcerpt: categoryInfo.excerpt,

      isActualIncidentReport: true,
      nonIncidentReason: null,

      summary: nonGraphicSummary,

      locationWording: locationInfo.locationWording,
      locality: locationInfo.locality,
      city: locationInfo.city,
      district: locationInfo.district,
      state: locationInfo.state,
      locationPrecision: locationInfo.locationPrecision,
      locationExcerpt: locationInfo.locationExcerpt,
      locationIsPoliceOrCourtOnly: locationInfo.locationIsPoliceOrCourtOnly,

      incidentDateStart: temporalInfo.incidentDateStart,
      incidentDateEnd: temporalInfo.incidentDateEnd,
      incidentDateInferred: temporalInfo.incidentDateInferred,
      dateWording: temporalInfo.dateWording,
      dateExcerpt: temporalInfo.dateExcerpt,
      isHistoricalCase: temporalInfo.isHistoricalCase,
      articlePublishedAt: validPubDate,

      primarySourceName: article.sourceName || "Verified Media",
      primarySourceUrl: article.sourceUrl,

      extractionMethod: this.extractionMethod,
      confidenceScore,
      confidenceIsCalibrated: false,

      reviewStatus,
      reviewReasons,
    };

    return {
      success: true,
      candidate,
      insufficientInfoReason: null,
      rawTextAnalyzedLength,
    };
  }

  async extractBatch(articles: ArticleInput[]): Promise<ExtractionResult[]> {
    const results: ExtractionResult[] = [];
    for (const article of articles) {
      results.push(await this.extractIncident(article));
    }
    return results;
  }

  // -------------------------------------------------------------
  // Internal Detection & Extraction Sub-routines
  // -------------------------------------------------------------

  /**
   * Identifies non-incident articles:
   * - Opinion / Editorials
   * - General Safety Advice / Tips
   * - Statistical / NCRB aggregates
   * - Policy / Legislative announcements
   */
  private detectNonIncidentType(
    title: string,
    summary: string,
    fullText: string,
  ): { isNonIncident: boolean; type?: NonIncidentType; reason?: string } {
    const lower = `${title} ${summary}`.toLowerCase();

    // 1. Opinion / Editorial
    if (
      /\b(opinion|editorial|column|viewpoint|perspective|commentary|essay|op-ed|guest column)\b/i.test(
        title,
      ) ||
      /\b(why we need|why india needs|our take on|the need for|what is wrong with)\b/i.test(title)
    ) {
      return {
        isNonIncident: true,
        type: "OPINION_EDITORIAL",
        reason: "Editorial or opinion commentary rather than a factual incident report.",
      };
    }

    // 2. General Safety Advice / Self-defense tips
    if (
      /\b(safety tips|how to stay safe|self-defense tips|safety guidelines for commuters|dos and don'ts|safety checklist|precautions for women)\b/i.test(
        title,
      ) ||
      /\b(here are \d+ (?:ways|tips|steps)|simple ways to protect yourself)\b/i.test(title)
    ) {
      return {
        isNonIncident: true,
        type: "GENERAL_ADVICE",
        reason:
          "General instructional or preventive safety advice without a specific incident occurrence.",
      };
    }

    // 3. Statistical / NCRB aggregate reports
    if (
      /\b(ncrb report|crime statistics|survey reveals|study finds|annual report shows|rate of crime against women rose by|data reveals|survey on women)\b/i.test(
        title,
      ) ||
      /\b(\d+ percent increase in crimes|index ranks best and worst cities)\b/i.test(title)
    ) {
      // If headline is clearly an aggregate statistical analysis rather than a specific case
      if (!/\b(arrested|held|fir|victim|survivor|woman killed|raped|assaulted)\b/i.test(title)) {
        return {
          isNonIncident: true,
          type: "STATISTICS_REPORT",
          reason:
            "Aggregate statistical or demographic survey report rather than an individual incident occurrence.",
        };
      }
    }

    // 4. Policy / Legislative announcements
    if (
      /\b(cabinet approves|scheme launched|new legislation introduced|nirbhaya fund allocated|pink booth launched|bill passed|budget allocated)\b/i.test(
        title,
      ) &&
      !/\b(rape|murder|assault|harass|stalk|attack)\b/i.test(title)
    ) {
      return {
        isNonIncident: true,
        type: "POLICY_ANNOUNCEMENT",
        reason: "Policy, legislative, or funding announcement without an individual incident.",
      };
    }

    return { isNonIncident: false };
  }

  /**
   * Classifies the incident category and extracts supporting sentence excerpt.
   */
  private extractCategory(
    title: string,
    summary: string,
    fullText: string,
  ): { category: ExtractedIncidentCategory; label: string; excerpt: string } | null {
    const textLower = fullText.toLowerCase();

    // 1. Sexual Assault & Rape
    const saRegex =
      /\b(rape|gangrape|gang-rape|sexual assault|sexually assaulted|molestation|molested|attempted rape|sodomy|sexual violence)\b/i;
    if (saRegex.test(textLower) || /(दुष्कर्म|बलात्कार|गैंगरेप|यौन उत्पीड़न)/i.test(textLower)) {
      const excerpt = this.findMatchingExcerpt(fullText, saRegex) || title;
      return {
        category: "SEXUAL_ASSAULT",
        label: "Sexual Assault & Violence",
        excerpt,
      };
    }

    // 2. Domestic Violence & Dowry
    const dvRegex =
      /\b(domestic violence|dowry death|dowry harassment|cruelty by husband|in-laws|wife beating|section 498a|domestic abuse)\b/i;
    if (dvRegex.test(textLower) || /(घरेलू हिंसा|दहेज|दहेज हत्या)/i.test(textLower)) {
      const excerpt = this.findMatchingExcerpt(fullText, dvRegex) || title;
      return {
        category: "DOMESTIC_DOWRY",
        label: "Domestic & Dowry Violence",
        excerpt,
      };
    }

    // 3. Cyber Harassment & Online Abuse
    const cyberRegex =
      /\b(cyberstalking|cyber stalking|deepfake|deepfakes|sextortion|morphed photos|online harassment|cyber bullying|image abuse|blackmail online)\b/i;
    if (cyberRegex.test(textLower) || /(साइबर अपराध|डीपफेक|मॉर्फ्ड फोटो)/i.test(textLower)) {
      const excerpt = this.findMatchingExcerpt(fullText, cyberRegex) || title;
      return {
        category: "CYBER_HARASSMENT",
        label: "Cyberstalking & Online Abuse",
        excerpt,
      };
    }

    // 4. Kidnapping & Human Trafficking
    const kidnapRegex =
      /\b(kidnapping|kidnapped|abduction|abducted|human trafficking|sex trafficking|trafficked|minor abducted)\b/i;
    if (kidnapRegex.test(textLower) || /(अपहरण|मानव तस्करी|लापता लड़की)/i.test(textLower)) {
      const excerpt = this.findMatchingExcerpt(fullText, kidnapRegex) || title;
      return {
        category: "KIDNAPPING_TRAFFICKING",
        label: "Kidnapping & Trafficking",
        excerpt,
      };
    }

    // 5. Harassment & Stalking
    const harassRegex =
      /\b(harassment|harassed|eve-teasing|eve teasing|stalking|stalked|stalker|voyeurism|catcalling|inappropriate touching|outraging modesty)\b/i;
    if (harassRegex.test(textLower) || /(छेड़छाड़|स्टॉकिंग|उत्पीड़न)/i.test(textLower)) {
      const excerpt = this.findMatchingExcerpt(fullText, harassRegex) || title;
      return {
        category: "HARASSMENT_STALKING",
        label: "Harassment & Stalking",
        excerpt,
      };
    }

    // 6. Homicide & Severe Violence
    const homicideRegex =
      /\b(murder|murdered|killed|acid attack|honour killing|honor killing|throat slit|stabbed|burned alive|beaten to death|homicide|dead body found)\b/i;
    if (
      homicideRegex.test(textLower) ||
      /(हत्या|एसिड अटैक|जिंदा जलाया|चाकू मारकर)/i.test(textLower)
    ) {
      const excerpt = this.findMatchingExcerpt(fullText, homicideRegex) || title;
      return {
        category: "HOMICIDE_VIOLENCE",
        label: "Homicide & Severe Violence",
        excerpt,
      };
    }

    // 7. Generic incident check
    if (/\b(crime against woman|assaulted|attacked|injured)\b/i.test(textLower)) {
      const excerpt =
        this.findMatchingExcerpt(fullText, /\b(assaulted|attacked|injured)\b/i) || title;
      return {
        category: "OTHER",
        label: "Safety Incident",
        excerpt,
      };
    }

    return null;
  }

  /**
   * Extracts location and disambiguates between actual incident location vs police station, hospital, or dateline.
   */
  private extractLocation(
    title: string,
    summary: string,
    fullText: string,
    existingLocationTag?: string,
  ): {
    locationWording: string | null;
    locality: string | null;
    city: string | null;
    district: string | null;
    state: string | null;
    locationPrecision: LocationPrecision;
    locationExcerpt: string | null;
    locationIsPoliceOrCourtOnly: boolean;
  } {
    // 1. Strip journalist dateline from beginning of text to avoid confusing dateline city with incident location
    // e.g. "KOLKATA: A woman..." or "NEW DELHI, Nov 6 (PTI) — A 22-year-old..."
    let narrative = fullText;
    let datelineCity: string | null = null;
    const datelineMatch = narrative.match(
      /^([A-Z\s]{3,20})(?:,\s*[A-Za-z]+\s*\d{1,2})?\s*(?:\([^)]+\))?\s*[-—:]\s*/,
    );
    if (datelineMatch) {
      datelineCity = datelineMatch[1].trim();
      narrative = narrative.slice(datelineMatch[0].length);
    }

    // 2. Detect police stations, courthouses, or hospitals mentioned
    const policeStationRegex =
      /\b(?:at|under|in|with|complaint lodged at|complaint filed at|fir registered at|case registered at)\s+([A-Za-z\s]+?)\s+(?:police station|\bps\b|thana)\b/i;
    const policeMatch = fullText.match(policeStationRegex);

    const hospitalRegex =
      /\b(?:admitted to|rushed to|treated at|undergoing treatment at|brought to|shifted to|taken to)\s+([A-Za-z\s]+?(?:hospital|medical college|clinic|nursing home))\b/i;
    const hospitalMatch = fullText.match(hospitalRegex);

    const courtRegex =
      /\b(?:produced before|heard by|remanded by|verdict by|sentenced by|appealed in)\s+([A-Za-z\s]+?(?:court|magistrate|bench|tribunal))\b/i;
    const courtMatch = fullText.match(courtRegex);

    // 3. Search for explicit crime location prepositional phrases:
    // e.g. "at a deserted alley near Karunamoyee", "inside a cab on EM Bypass", "while walking near Gariahat crossing"
    const crimeSceneRegex =
      /\b(?:at|near|on|along|inside|outside|in front of)\s+([a-zA-Z0-9\s,–-]+?(?:metro station|railway station|bus stop|crossing|corridor|bypass|junction|park|market|lane|road|street|nagar|colony|sector|chowk|bridge|flyover|apartment|complex|mall))\b/i;
    const crimeSceneMatch = narrative.match(crimeSceneRegex);

    let locality: string | null = null;
    let locationWording: string | null = null;
    let locationExcerpt: string | null = null;
    let locationIsPoliceOrCourtOnly = false;

    if (crimeSceneMatch) {
      const matchPos = crimeSceneMatch.index ?? 0;
      const followingText = narrative.slice(
        matchPos + crimeSceneMatch[0].length,
        matchPos + crimeSceneMatch[0].length + 35,
      );
      const isFacilityWord =
        /^\s*(?:police station|\bps\b|thana|outpost|hospital|medical college|court|magistrate|bench)/i.test(
          followingText,
        );

      // Verify that this matched phrase is not part of a police station/hospital name (e.g. Park Street Police Station)
      if (!isFacilityWord) {
        locality = crimeSceneMatch[1].trim().replace(/^(?:a|an|the)\s+/i, "");
        locationWording = crimeSceneMatch[0].trim();
        locationExcerpt = this.findMatchingExcerpt(narrative, crimeSceneRegex);
      }
    }

    // 4. Match City, District, State from Indian States & Cities catalog
    let city: string | null = null;
    let state: string | null = null;

    const lowerNarrative = narrative.toLowerCase();

    for (const entry of INDIAN_STATES_AND_UTS) {
      // Match cities
      for (const c of entry.cities) {
        const cityRegex = new RegExp(`\\b${c}\\b`, "i");
        if (cityRegex.test(lowerNarrative)) {
          city = c
            .split(" ")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");
          state = entry.state;
          break;
        }
      }
      if (city) break;

      // Match state name
      const stateRegex = new RegExp(`\\b${entry.state}\\b`, "i");
      if (stateRegex.test(lowerNarrative)) {
        state = entry.state;
      }
    }

    // Fallback to dateline city if no other city in narrative
    if (!city && datelineCity) {
      const cleanDateline = datelineCity.toLowerCase();
      for (const entry of INDIAN_STATES_AND_UTS) {
        if (
          entry.cities.some((c) => c === cleanDateline) ||
          entry.state.toLowerCase() === cleanDateline
        ) {
          city = datelineCity.charAt(0).toUpperCase() + datelineCity.slice(1).toLowerCase();
          state = entry.state;
          break;
        }
      }
    }

    // Disambiguate if only police station was found and no crime scene
    if (!locality && policeMatch) {
      const psName = policeMatch[1].trim();
      locationWording = `Jurisdiction of ${psName} Police Station (exact scene unstated)`;
      locationExcerpt = this.findMatchingExcerpt(fullText, policeStationRegex);
      locationIsPoliceOrCourtOnly = true;
    } else if (!locality && hospitalMatch) {
      const hospName = hospitalMatch[1].trim();
      locationWording = `Victim treated at ${hospName} (incident occurred elsewhere)`;
      locationExcerpt = this.findMatchingExcerpt(fullText, hospitalRegex);
      locationIsPoliceOrCourtOnly = true;
    } else if (!locality && courtMatch) {
      const courtName = courtMatch[1].trim();
      locationWording = `Judicial venue: ${courtName} (incident location unstated)`;
      locationExcerpt = this.findMatchingExcerpt(fullText, courtRegex);
      locationIsPoliceOrCourtOnly = true;
    }

    // Precision calculation
    let locationPrecision: LocationPrecision = "UNKNOWN";
    if (locality && !locationIsPoliceOrCourtOnly) {
      locationPrecision = "LOCALITY";
    } else if (city) {
      locationPrecision = "CITY";
    } else if (state) {
      locationPrecision = "STATE";
    }

    return {
      locationWording: locationWording || (city ? `${city}${state ? `, ${state}` : ""}` : null),
      locality: locality && !locationIsPoliceOrCourtOnly ? locality : null,
      city,
      district: null,
      state,
      locationPrecision,
      locationExcerpt: locationExcerpt || (city ? `Reported in ${city}` : null),
      locationIsPoliceOrCourtOnly,
    };
  }

  /**
   * Extracts temporal information distinguishing incident date from article publication date.
   */
  private extractTemporal(
    fullText: string,
    articlePublishedAt: Date,
  ): {
    incidentDateStart: Date | null;
    incidentDateEnd: Date | null;
    incidentDateInferred: boolean;
    dateWording: string | null;
    dateExcerpt: string | null;
    isHistoricalCase: boolean;
  } {
    const textLower = fullText.toLowerCase();

    // 1. Check for historical case or court proceedings mentioning older years
    // e.g. "dating back to 2019", "incident occurred in 2021", "accused in 2018 rape case"
    const historicalYearRegex =
      /\b(?:in|during|dating back to|registered in|case of)\s+(201\d|202[0-3])\b/i;
    const histMatch = textLower.match(historicalYearRegex);
    if (histMatch) {
      const year = parseInt(histMatch[1], 10);
      const pubYear = articlePublishedAt.getFullYear();
      if (year < pubYear) {
        const histDate = new Date(year, 5, 15); // midpoint of that year
        return {
          incidentDateStart: histDate,
          incidentDateEnd: histDate,
          incidentDateInferred: true,
          dateWording: histMatch[0],
          dateExcerpt: this.findMatchingExcerpt(fullText, historicalYearRegex),
          isHistoricalCase: true,
        };
      }
    }

    // 2. Check for relative dates resolved against article publication date
    // "yesterday"
    if (/\byesterday\b/i.test(textLower)) {
      const inferredDate = new Date(articlePublishedAt);
      inferredDate.setDate(inferredDate.getDate() - 1);
      return {
        incidentDateStart: inferredDate,
        incidentDateEnd: inferredDate,
        incidentDateInferred: true,
        dateWording: "yesterday",
        dateExcerpt: this.findMatchingExcerpt(fullText, /\byesterday\b/i),
        isHistoricalCase: false,
      };
    }

    // "last night" / "late last night"
    if (/\b(?:late\s+)?last night\b/i.test(textLower)) {
      const inferredDate = new Date(articlePublishedAt);
      inferredDate.setDate(inferredDate.getDate() - 1);
      return {
        incidentDateStart: inferredDate,
        incidentDateEnd: inferredDate,
        incidentDateInferred: true,
        dateWording: "last night",
        dateExcerpt: this.findMatchingExcerpt(fullText, /\blast night\b/i),
        isHistoricalCase: false,
      };
    }

    // "two days ago" / "three days ago"
    const daysAgoMatch = textLower.match(/\b(two|three|four|five|\d+)\s+days ago\b/i);
    if (daysAgoMatch) {
      let days = parseInt(daysAgoMatch[1], 10);
      if (isNaN(days)) {
        if (daysAgoMatch[1] === "two") days = 2;
        else if (daysAgoMatch[1] === "three") days = 3;
        else if (daysAgoMatch[1] === "four") days = 4;
        else if (daysAgoMatch[1] === "five") days = 5;
        else days = 2;
      }
      const inferredDate = new Date(articlePublishedAt);
      inferredDate.setDate(inferredDate.getDate() - days);
      return {
        incidentDateStart: inferredDate,
        incidentDateEnd: inferredDate,
        incidentDateInferred: true,
        dateWording: daysAgoMatch[0],
        dateExcerpt: this.findMatchingExcerpt(fullText, /\b(?:\w+|\d+)\s+days ago\b/i),
        isHistoricalCase: false,
      };
    }

    // "earlier this week"
    if (/\bearlier this week\b/i.test(textLower)) {
      const inferredDate = new Date(articlePublishedAt);
      inferredDate.setDate(inferredDate.getDate() - 3);
      return {
        incidentDateStart: inferredDate,
        incidentDateEnd: inferredDate,
        incidentDateInferred: true,
        dateWording: "earlier this week",
        dateExcerpt: this.findMatchingExcerpt(fullText, /\bearlier this week\b/i),
        isHistoricalCase: false,
      };
    }

    // 3. Explicit day of the week: "on Monday night", "on Friday", "late Tuesday"
    const dayOfWeekRegex =
      /\b(?:on\s+|late\s+)?(monday|tuesday|wednesday|thursday|friday|saturday|sunday)(?:\s+night|\s+evening|\s+afternoon)?\b/i;
    const dowMatch = textLower.match(dayOfWeekRegex);
    if (dowMatch && !textLower.includes("every sunday")) {
      // Calculate closest preceding weekday from publication date
      const daysOfWeek = [
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
      ];
      const targetDay = daysOfWeek.indexOf(dowMatch[1].toLowerCase());
      if (targetDay !== -1) {
        const inferredDate = new Date(articlePublishedAt);
        const currentDay = inferredDate.getDay();
        let diff = currentDay - targetDay;
        if (diff <= 0) diff += 7; // Go to most recent preceding occurrence
        inferredDate.setDate(inferredDate.getDate() - diff);

        return {
          incidentDateStart: inferredDate,
          incidentDateEnd: inferredDate,
          incidentDateInferred: true,
          dateWording: dowMatch[0],
          dateExcerpt: this.findMatchingExcerpt(fullText, dayOfWeekRegex),
          isHistoricalCase: false,
        };
      }
    }

    // 4. Explicit calendar date: "on 14 November", "on October 23", "on 5th May 2026", "on August 9, 2024"
    const months = [
      "january",
      "february",
      "march",
      "april",
      "may",
      "june",
      "july",
      "august",
      "september",
      "october",
      "november",
      "december",
    ];
    const monthRegexStr = months.join("|");
    const calendarDateRegex = new RegExp(
      `\\b(?:on\\s+)?(?:(\\d{1,2})(?:st|nd|rd|th)?\\s+(${monthRegexStr})|(${monthRegexStr})\\s+(\\d{1,2})(?:st|nd|rd|th)?)(?:\\s*,?\\s*(\\d{4}))?\\b`,
      "i",
    );
    const calMatch = textLower.match(calendarDateRegex);
    if (calMatch) {
      let day: number;
      let monthName: string;
      if (calMatch[1] && calMatch[2]) {
        // "14 November" or "5th May"
        day = parseInt(calMatch[1], 10);
        monthName = calMatch[2].toLowerCase();
      } else {
        // "August 9" or "October 23"
        day = parseInt(calMatch[4], 10);
        monthName = calMatch[3].toLowerCase();
      }

      const month = months.indexOf(monthName);
      const year = calMatch[5] ? parseInt(calMatch[5], 10) : articlePublishedAt.getFullYear();

      if (month !== -1 && day >= 1 && day <= 31) {
        const explicitDate = new Date(year, month, day);
        const ageMs = articlePublishedAt.getTime() - explicitDate.getTime();
        const isHistorical =
          ageMs > 90 * 24 * 60 * 60 * 1000 || year < articlePublishedAt.getFullYear();

        return {
          incidentDateStart: explicitDate,
          incidentDateEnd: explicitDate,
          incidentDateInferred: false,
          dateWording: calMatch[0],
          dateExcerpt: this.findMatchingExcerpt(fullText, calendarDateRegex),
          isHistoricalCase: isHistorical,
        };
      }
    }

    // No date mentioned
    return {
      incidentDateStart: null,
      incidentDateEnd: null,
      incidentDateInferred: false,
      dateWording: null,
      dateExcerpt: null,
      isHistoricalCase: false,
    };
  }

  /**
   * Generates a non-graphic, factual, concise summary with survivor names/contacts scrubbed.
   */
  private generateNonGraphicSummary(
    title: string,
    summary: string,
    category: ExtractedIncidentCategory,
    location?: string | null,
  ): string {
    // 1. Scrub sensitive names, contact info, exact house numbers to respect POCSO & Section 228A IPC
    let text = stripHtmlTags(summary || title);

    // Scrub victim names / minors
    text = text.replace(
      /\b(minor\s+(?:girl|child|victim|student)?\s*(?:named|identified as)\s+)([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/gi,
      "$1[survivor identity protected]",
    );
    text = text.replace(
      /\b(rape\s+(?:victim|survivor)\s*(?:named|identified as)\s+)([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/gi,
      "$1[survivor identity protected]",
    );

    // Scrub exact phone numbers
    text = text.replace(/\b(?:\+?91[\s-]?)?[6789]\d{9}\b/g, "[phone number redacted]");

    // Scrub exact house/flat numbers
    text = text.replace(
      /\b(?:flat|house|plot)\s*no\.?\s*[0-9A-Za-z/-]+\b/gi,
      "[residence address]",
    );

    // Truncate to clean 2-sentence maximum
    const sentences = text
      .split(/(?<=[.!?])\s+/)
      .filter((s) => s.length > 10)
      .slice(0, 2);

    let clean = sentences.join(" ").trim();
    if (clean.length > 280) {
      clean = clean.slice(0, 277).trim() + "...";
    }

    return clean || title;
  }

  /**
   * Extracts the full sentence containing the matching pattern.
   */
  private findMatchingExcerpt(text: string, regex: RegExp): string | null {
    const sentences = text.split(/(?<=[.!?])\s+/);
    for (const sentence of sentences) {
      if (regex.test(sentence)) {
        return sentence.trim();
      }
    }
    return null;
  }
}

/**
 * Singleton instance of RuleBasedIncidentExtractor.
 * Additional neural extractors can be registered or swapped here.
 */
export const defaultIncidentExtractor: IncidentExtractorService = new RuleBasedIncidentExtractor();
