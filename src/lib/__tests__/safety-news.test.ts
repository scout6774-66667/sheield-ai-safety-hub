import test from "node:test";
import assert from "node:assert/strict";
import {
  decodeHtmlEntities,
  stripHtmlTags,
  isRelevantSafetyArticle,
  isOverseasArticle,
  categorizeArticle,
  detectLocationTag,
  detectIndianLocation,
  detectIncidentCategory,
  detectLanguage,
  sanitizeSensitiveHeadline,
  getTitleFingerprint,
  areTitlesDuplicate,
  detectContentWarning,
  parseFeedXml,
} from "../safety-news-ingest.ts";
import { validateSafeUrl } from "../ssrf.ts";

test("Safety News - HTML entity decoding & tag cleaning", () => {
  const dirty =
    "<p>Madras High Court &amp; Supreme Court &quot;affirm&quot; women&#39;s rights &mdash; step forward.</p>";
  const clean = stripHtmlTags(dirty);
  assert.equal(clean, 'Madras High Court & Supreme Court "affirm" women\'s rights — step forward.');

  const entityOnly = decodeHtmlEntities("&lt;tag&gt; &#8216;test&#8217; &amp; &hellip;");
  assert.equal(entityOnly, "<tag> 'test' & ...");
});

test("Safety News - Contextual relevance filtering targets women's safety & rights in India", () => {
  // Relevant safety articles in India
  assert.equal(
    isRelevantSafetyArticle(
      "High Court directs police to speed up women safety measures at metro stations",
      "The bench ordered installation of panic buttons and CCTV cameras.",
    ),
    true,
  );

  assert.equal(
    isRelevantSafetyArticle(
      "Kolkata hotels to implement 15-point safety guidelines for female guests",
      "Mandatory staff background checks and round-the-clock helpline access.",
    ),
    true,
  );

  assert.equal(
    isRelevantSafetyArticle(
      "Supreme Court verdict strengthens POSH Act compliance across corporate campuses",
      "Internal complaints committees must complete inquiries within 90 days.",
    ),
    true,
  );

  assert.equal(
    isRelevantSafetyArticle(
      "Pink booth initiative launched to assist women commuters during late night hours",
      "Special police desks set up near major transit junctions.",
    ),
    true,
  );

  // Relevant Hindi crime/safety reporting
  assert.equal(
    isRelevantSafetyArticle(
      "लखनऊ में महिला सुरक्षा को लेकर पुलिस का विशेष चेकिंग अभियान",
      "छेड़छाड़ रोकने के लिए पिंक पेट्रोल टीम ने चौराहों पर की गश्त।",
    ),
    true,
  );

  // Irrelevant general news (should be filtered out)
  assert.equal(
    isRelevantSafetyArticle(
      "India vs Australia 3rd Test: Match delayed due to heavy rain in Sydney",
      "The umpires inspected the pitch after tea and called stumps for day two.",
    ),
    false,
  );

  assert.equal(
    isRelevantSafetyArticle(
      "Tech giants unveil new foldable smartphone lineup with enhanced battery life",
      "The latest device features improved screen durability and faster charging.",
    ),
    false,
  );

  assert.equal(
    isRelevantSafetyArticle(
      "Sensex jumps 450 points led by banking and automobile shares",
      "Foreign institutional investors were net buyers during today's trading session.",
    ),
    false,
  );
});

test("Safety News - Overseas incident filter excludes foreign crimes without India connection", () => {
  // Foreign crimes that should be rejected
  assert.equal(
    isOverseasArticle(
      "Winston-Salem man gets jail for assaulting a woman in 2024",
      "Superior Court sentenced defendant in North Carolina assault case.",
      "Winston-Salem Journal",
    ),
    true,
  );

  assert.equal(
    isOverseasArticle(
      "Florida police arrest suspect in late night sexual assault at Orlando park",
      "Orange County sheriff deputies took the man into custody on Friday.",
      "Orlando Sentinel",
    ),
    true,
  );

  assert.equal(
    isOverseasArticle(
      "Metropolitan Police in London launch investigation into stalking complaint",
      "Scotland Yard issued an appeal for witnesses in central London.",
      "BBC News",
    ),
    true,
  );

  // Indian incident reported by international press should NOT be treated as overseas
  assert.equal(
    isOverseasArticle(
      "Indian Supreme Court orders expedited trial in Kolkata hospital doctor assault case",
      "CBI files chargesheet under Indian law in New Delhi.",
      "Reuters",
    ),
    false,
  );
});

test("Safety News - Incident category classification covers all 7 incident types", () => {
  // 1. Sexual Assault
  const assault = detectIncidentCategory(
    "Police arrest two accused in sexual assault case of female commuter",
    "Charges filed under Section 376 and POCSO act.",
  );
  assert.equal(assault.code, "SEXUAL_ASSAULT");

  // 2. Harassment & Stalking
  const stalking = detectIncidentCategory(
    "Techie arrested for stalking and eve-teasing college students near metro gate",
    "Victims reported repeated harassment over three weeks.",
  );
  assert.equal(stalking.code, "HARASSMENT_STALKING");

  // 3. Domestic Violence & Dowry
  const domestic = detectIncidentCategory(
    "Court denies anticipatory bail in dowry harassment and domestic violence plea",
    "Complainant alleged physical cruelty by in-laws under Section 498A.",
  );
  assert.equal(domestic.code, "DOMESTIC_DOWRY");

  // 4. Kidnapping & Trafficking
  const trafficking = detectIncidentCategory(
    "Inter-state human trafficking racket busted, 4 missing minor girls rescued",
    "Police intercepted the suspects attempting to traffic victims across state borders.",
  );
  assert.equal(trafficking.code, "KIDNAPPING_TRAFFICKING");

  // 5. Cyber Harassment & Online Abuse
  const cyber = detectIncidentCategory(
    "Cyber crime cell registers FIR against youth for creating deepfake images of female classmate",
    "Accused threatened to leak morphed photos online.",
  );
  assert.equal(cyber.code, "CYBER_HARASSMENT");

  // 6. Homicide & Severe Violence
  const homicide = detectIncidentCategory(
    "Police arrest prime accused in fatal acid attack on college student",
    "The survivor suffered severe burn injuries before succumbing to wounds.",
  );
  assert.equal(homicide.code, "HOMICIDE_VIOLENCE");

  // 7. Advisories & Legal Action
  const advisory = detectIncidentCategory(
    "NCW issues nationwide advisory on emergency helplines and night shift transport SOP",
    "Guidelines mandate GPS tracked cabs and verified female security escorts.",
  );
  assert.equal(advisory.code, "ADVISORY_INVESTIGATION");
});

test("Safety News - Indian State and City location detection across states and UTs", () => {
  // West Bengal / Kolkata
  const kolkata = detectIndianLocation("Incident reported in Salt Lake, Kolkata near sector 5", "");
  assert.equal(kolkata.state, "West Bengal");
  assert.equal(kolkata.city, "Kolkata");
  assert.equal(kolkata.locationTag, "Kolkata, West Bengal");

  // Delhi NCR
  const delhi = detectIndianLocation(
    "Delhi NCR launches new helpline for female night shift workers",
    "",
  );
  assert.equal(delhi.state, "Delhi");
  assert.equal(delhi.locationTag, "Delhi NCR");

  // Maharashtra / Mumbai
  const mumbai = detectIndianLocation("Mumbai police set up round-the-clock patrol in Bandra", "");
  assert.equal(mumbai.state, "Maharashtra");
  assert.equal(mumbai.city, "Mumbai");
  assert.equal(mumbai.locationTag, "Mumbai, Maharashtra");

  // Karnataka / Bengaluru
  const blr = detectIndianLocation("Bengaluru tech corridor enhances shuttle security", "");
  assert.equal(blr.state, "Karnataka");
  assert.equal(blr.city, "Bengaluru");

  // Uttar Pradesh / Lucknow
  const up = detectIndianLocation(
    "Lucknow administration tightens street security in Uttar Pradesh",
    "",
  );
  assert.equal(up.state, "Uttar Pradesh");
  assert.equal(up.city, "Lucknow");

  // Bihar / Patna
  const bihar = detectIndianLocation("Patna police rescue missing girl in special operation", "");
  assert.equal(bihar.state, "Bihar");
  assert.equal(bihar.city, "Patna");

  // Chandigarh (UT)
  const chd = detectIndianLocation(
    "Chandigarh fast track court convicts accused in safety violation",
    "",
  );
  assert.equal(chd.state, "Chandigarh");
  assert.equal(chd.locationTag, "Chandigarh");

  // Pan-India / National
  const national = detectIndianLocation(
    "Supreme Court of India issues pan-india directives for women safety",
    "",
  );
  assert.equal(national.locationTag, "National (All India)");
  assert.equal(national.isNational, true);

  // Unspecified location
  const unspecified = detectIndianLocation(
    "Awareness campaign on women legal rights launched",
    "Civic seminar held.",
  );
  assert.equal(unspecified.locationTag, "Location unspecified");
});

test("Safety News - Minor identity and POCSO survivor privacy protection", () => {
  const sensitiveHeadline =
    "Court sentences accused for crime against minor girl named Priya in coaching center";
  const sanitized = sanitizeSensitiveHeadline(sensitiveHeadline);
  assert.doesNotMatch(sanitized, /\bPriya\b/);
  assert.match(sanitized, /\[identity protected\]/i);

  const cleanHeadline = "Police arrest suspect in stalking complaint filed by woman commuter";
  assert.equal(sanitizeSensitiveHeadline(cleanHeadline), cleanHeadline);
});

test("Safety News - Language detection supports English, Hindi, and Bengali", () => {
  assert.equal(detectLanguage("Women safety night audit launched in Delhi NCR"), "en");
  assert.equal(detectLanguage("महिला सुरक्षा को लेकर पुलिस ने चलाया विशेष चेकिंग अभियान"), "hi");
  assert.equal(detectLanguage("কলকাতায় মহিলা যাত্রীদের সুরক্ষায় বিশেষ হেল্পলাইন চালু"), "bn");
});

test("Safety News - Title fingerprint & cross-provider duplicate detection", () => {
  const titleA = "Kolkata Doctor Rape-Murder Case: CBI Files Chargesheet Against Accused";
  const titleB = "CBI files charge sheet in Kolkata doctor rape and murder case";
  const unrelated = "Delhi police inaugurate 50 new pink booths across metro corridors";

  assert.equal(areTitlesDuplicate(titleA, titleB), true);
  assert.equal(areTitlesDuplicate(titleA, unrelated), false);

  const fp = getTitleFingerprint("The CBI files chargesheet in Kolkata Doctor case");
  assert.match(fp, /cbi/);
  assert.match(fp, /kolkata/);
});

test("Safety News - Content warning detector for sensitive assault reporting", () => {
  const sensitiveText = "Court hears arguments in sexual assault case involving night commute";
  const warning = detectContentWarning(sensitiveText);
  assert.match(warning || "", /Sensitive: Contains reports of sexual assault/i);

  const domesticText = "Helpline data shows surge in domestic violence distress calls";
  const domesticWarning = detectContentWarning(domesticText);
  assert.match(domesticWarning || "", /Sensitive: Reports domestic abuse/i);

  const benignText = "High Court orders improved lighting and emergency buttons on transit routes";
  assert.equal(detectContentWarning(benignText), null);
});

test("Safety News - RSS 2.0 XML parsing extracts relevant items and discards unrelated content", () => {
  const sampleXml = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0">
    <channel>
      <title>National Daily</title>
      <item>
        <title><![CDATA[High Court directs police to speed up women safety measures at Kolkata stations]]></title>
        <link>https://example.com/court-order-women-safety</link>
        <description><![CDATA[The division bench instructed transit authorities to install panic buttons.]]></description>
        <pubDate>Mon, 03 Nov 2026 10:00:00 GMT</pubDate>
      </item>
      <item>
        <title><![CDATA[Tech giant announces next-generation chip architecture]]></title>
        <link>https://example.com/tech-news</link>
        <description><![CDATA[The new processor delivers 20% faster speeds with reduced power draw.]]></description>
        <pubDate>Mon, 03 Nov 2026 11:00:00 GMT</pubDate>
      </item>
    </channel>
  </rss>`;

  const articles = parseFeedXml(sampleXml, "National Daily", "VERIFIED_PRESS");
  assert.equal(articles.length, 1);
  assert.equal(
    articles[0].title,
    "High Court directs police to speed up women safety measures at Kolkata stations",
  );
  assert.equal(articles[0].sourceUrl, "https://example.com/court-order-women-safety");
  assert.equal(articles[0].locationTag, "Kolkata, West Bengal");
  assert.equal(articles[0].category, "LEGAL_RIGHTS");
  assert.equal(articles[0].sourceName, "National Daily");
});

test("Safety News - Atom feed XML parsing extracts relevant entries", () => {
  const atomXml = `<?xml version="1.0" encoding="utf-8"?>
  <feed xmlns="http://www.w3.org/2005/Atom">
    <title>Civic Updates</title>
    <entry>
      <title>Pink shuttle bus service expanded across Delhi NCR metro corridors for female commuters</title>
      <link href="https://example.com/pink-shuttle-service" />
      <summary>Transit authority introduces 25 dedicated electric feeder shuttles connecting women passengers safely between metro lines.</summary>
      <published>2026-11-03T09:30:00Z</published>
    </entry>
  </feed>`;

  const articles = parseFeedXml(atomXml, "Civic Updates", "VERIFIED_PRESS");
  assert.equal(articles.length, 1);
  assert.match(articles[0].title, /Pink shuttle bus service expanded/);
  assert.equal(articles[0].locationTag, "Delhi NCR");
  assert.equal(articles[0].category, "TRANSIT");
});

test("Safety News - SSRF security guard blocks unsafe hosts for moderator articles", async () => {
  const loopback = await validateSafeUrl("http://127.0.0.1:8000/news");
  assert.equal(loopback.valid, false);

  const localName = await validateSafeUrl("http://localhost:5173/admin");
  assert.equal(localName.valid, false);

  const internalIp = await validateSafeUrl("http://192.168.0.1/story");
  assert.equal(internalIp.valid, false);

  const fileUri = await validateSafeUrl("file:///var/log/system.log");
  assert.equal(fileUri.valid, false);

  const publicHttps = await validateSafeUrl(
    "https://indianexpress.com/article/cities/kolkata/safety-update",
  );
  assert.equal(publicHttps.valid, true);
});

test("Safety News - Location filter semantics preserve National updates", () => {
  const articles = [
    { id: "1", title: "Kolkata safety drive", locationTag: "Kolkata, West Bengal" },
    { id: "2", title: "National legal landmark verdict", locationTag: "National (All India)" },
    { id: "3", title: "Mumbai transit update", locationTag: "Mumbai, Maharashtra" },
  ];

  const selectedLocation = "West Bengal";
  const filtered = articles.filter(
    (a) => a.locationTag.includes(selectedLocation) || a.locationTag === "National (All India)",
  );

  assert.equal(filtered.length, 2);
  assert.deepEqual(
    filtered.map((a) => a.id),
    ["1", "2"],
  );
});

test("Safety News - NewsAPI data extraction & removed article filtering", () => {
  const sampleNewsApiPayload = [
    {
      source: { id: "the-times-of-india", name: "The Times of India" },
      author: "TNN",
      title: "Women must feel safe using cabs for worry-free career, NCW chief says: Report",
      description:
        "National Commission for Women emphasizes safe public and private transit infrastructure.",
      url: "https://timesofindia.indiatimes.com/city/delhi/women-cab-safety-ncw/123.cms",
      urlToImage: "https://static.toiimg.com/thumb/msid-123.jpg",
      publishedAt: "2026-11-06T05:40:04Z",
      content: "Detailed coverage of safe transit protocols.",
    },
    {
      source: { id: null, name: "[Removed]" },
      author: null,
      title: "[Removed]",
      description: "[Removed]",
      url: "https://removed.com",
      urlToImage: null,
      publishedAt: "1970-01-01T00:00:00Z",
      content: "[Removed]",
    },
    {
      source: { id: "espn", name: "ESPN" },
      author: "Reporter",
      title: "Quarterback signs record deal as his mother and wife celebrate in stadium",
      description: "Football contract details announced during press conference.",
      url: "https://espn.com/nfl/story-456",
      urlToImage: "https://espn.com/image.jpg",
      publishedAt: "2026-11-06T10:00:00Z",
      content: "Sports update.",
    },
  ];

  const processed = [];
  for (const item of sampleNewsApiPayload) {
    if (
      !item.title ||
      item.title === "[Removed]" ||
      !item.url ||
      item.url.includes("removed.com") ||
      item.description === "[Removed]"
    ) {
      continue;
    }

    const cleanTitle = stripHtmlTags(item.title).slice(0, 200);
    const cleanSummary = stripHtmlTags(item.description || item.content || item.title).slice(
      0,
      800,
    );

    if (!isRelevantSafetyArticle(cleanTitle, cleanSummary, item.source?.name)) {
      continue;
    }

    processed.push({
      title: cleanTitle,
      summary: cleanSummary,
      sourceName: item.source?.name || "News Wire",
      sourceUrl: item.url,
      thumbnailUrl: item.urlToImage,
      locationTag: detectLocationTag(`${cleanTitle} ${cleanSummary}`),
      category: categorizeArticle(cleanTitle, cleanSummary),
      sourceType: "API_NEWSAPI",
      publishedAt: new Date(item.publishedAt),
    });
  }

  assert.equal(processed.length, 1);
  assert.equal(
    processed[0].title,
    "Women must feel safe using cabs for worry-free career, NCW chief says: Report",
  );
  assert.equal(processed[0].sourceName, "The Times of India");
  assert.equal(processed[0].sourceType, "API_NEWSAPI");
  assert.equal(processed[0].category, "TRANSIT");
  assert.equal(processed[0].locationTag, "National (All India)");
  assert.equal(processed[0].thumbnailUrl, "https://static.toiimg.com/thumb/msid-123.jpg");
});

test("Safety News - GNews normalization & regional text extraction", () => {
  const sampleGNewsPayload = [
    {
      title: "Chandigarh court convicts man in POCSO case, orders compensation for survivor",
      description:
        "Fast track special court sentenced the accused to 20 years rigorous imprisonment.",
      content: "Detailed legal briefing on women and child safety under POCSO Act.",
      url: "https://example.com/chandigarh-pocso-verdict",
      image: "https://example.com/court.jpg",
      publishedAt: "2026-11-06T19:46:38Z",
      source: {
        name: "The Tribune",
        url: "https://www.tribuneindia.com",
      },
    },
    {
      title: "Stock market updates: Tech indices advance in early trade",
      description: "Financial markets rally on positive corporate earnings.",
      content: "Stocks and finance.",
      url: "https://example.com/stocks",
      image: null,
      publishedAt: "2026-11-06T18:00:00Z",
      source: {
        name: "Financial Press",
        url: "https://example.com",
      },
    },
  ];

  const processed = [];
  for (const item of sampleGNewsPayload) {
    if (!item.title || !item.url) continue;

    const cleanTitle = stripHtmlTags(item.title).slice(0, 200);
    const cleanSummary = stripHtmlTags(item.description || item.content || item.title).slice(
      0,
      800,
    );

    if (!isRelevantSafetyArticle(cleanTitle, cleanSummary, item.source?.name)) {
      continue;
    }

    const locInfo = detectIndianLocation(cleanTitle, cleanSummary, item.source?.name);
    const incidentInfo = detectIncidentCategory(cleanTitle, cleanSummary);

    processed.push({
      title: cleanTitle,
      summary: cleanSummary,
      sourceName: item.source?.name ? stripHtmlTags(item.source.name) : "GNews Press",
      sourceUrl: item.url,
      thumbnailUrl: item.image,
      locationTag: locInfo.locationTag,
      category: categorizeArticle(cleanTitle, cleanSummary),
      incidentCategory: incidentInfo.code,
      incidentLabel: incidentInfo.label,
      contentWarning: detectContentWarning(`${cleanTitle} ${cleanSummary}`),
      sourceType: "API_GNEWS",
      providerId: "gnews.io",
      publishedAt: new Date(item.publishedAt),
      status: "PUBLISHED",
      isDelayed: true,
    });
  }

  assert.equal(processed.length, 1);
  assert.equal(
    processed[0].title,
    "Chandigarh court convicts man in POCSO case, orders compensation for survivor",
  );
  assert.equal(processed[0].sourceName, "The Tribune");
  assert.equal(processed[0].sourceType, "API_GNEWS");
  assert.equal(processed[0].providerId, "gnews.io");
  assert.equal(processed[0].locationTag, "Chandigarh");
  assert.equal(processed[0].incidentCategory, "ADVISORY_INVESTIGATION");
  assert.equal(processed[0].isDelayed, true);
});

test("Safety News - Multi-provider coordination & URL deduplication", () => {
  const newsApiArticle = {
    title: "Women must feel safe using cabs: NCW chief",
    summary: "Transit safety advisory issued.",
    sourceName: "The Times of India",
    sourceUrl: "https://timesofindia.indiatimes.com/safety-update-1",
    thumbnailUrl: "https://example.com/img1.jpg",
    locationTag: "National (All India)",
    category: "TRANSIT" as const,
    sourceType: "API_NEWSAPI",
    providerId: "newsapi.org",
    publishedAt: new Date("2026-11-06T10:00:00Z"),
    status: "PUBLISHED" as const,
  };

  const gnewsDuplicate = {
    title: "Women must feel safe using cabs: NCW chief (Wire Copy)",
    summary: "Transit safety update from wire.",
    sourceName: "The Times of India via GNews",
    sourceUrl: "https://timesofindia.indiatimes.com/safety-update-1",
    thumbnailUrl: "https://example.com/img1-alt.jpg",
    locationTag: "National (All India)",
    category: "TRANSIT" as const,
    sourceType: "API_GNEWS",
    providerId: "gnews.io",
    publishedAt: new Date("2026-11-06T09:30:00Z"),
    status: "PUBLISHED" as const,
  };

  const gnewsDistinct = {
    title: "Kolkata launches women safety night audit in Salt Lake",
    summary: "Joint inspection by police and civic volunteers.",
    sourceName: "Telegraph Metro",
    sourceUrl: "https://telegraphindia.com/kolkata-safety-audit",
    thumbnailUrl: null,
    locationTag: "Kolkata, West Bengal",
    category: "ADVISORY" as const,
    sourceType: "API_GNEWS",
    providerId: "gnews.io",
    publishedAt: new Date("2026-11-06T11:00:00Z"),
    status: "PUBLISHED" as const,
  };

  const rawList = [newsApiArticle, gnewsDuplicate, gnewsDistinct];

  rawList.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());

  const deduplicated = new Map();
  for (const item of rawList) {
    if (!deduplicated.has(item.sourceUrl)) {
      deduplicated.set(item.sourceUrl, item);
    }
  }

  const finalArticles = Array.from(deduplicated.values());
  assert.equal(finalArticles.length, 2);

  assert.equal(finalArticles[0].sourceUrl, "https://telegraphindia.com/kolkata-safety-audit");
  assert.equal(finalArticles[0].locationTag, "Kolkata, West Bengal");

  assert.equal(finalArticles[1].sourceUrl, "https://timesofindia.indiatimes.com/safety-update-1");
  assert.equal(finalArticles[1].sourceType, "API_NEWSAPI");
});
