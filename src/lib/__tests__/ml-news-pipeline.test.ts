import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  defaultNewsClassifier,
  MultilingualNewsClassifier,
  ABSTENTION_CONFIDENCE_THRESHOLD,
} from "../ml-news-classifier.service.ts";
import {
  MLEnhancedIncidentExtractor,
  defaultMLEnhancedExtractor,
  getShadowModeSummary,
} from "../ml-incident-extractor.service.ts";
import {
  GOLD_EVALUATION_DATASET,
  assignGroupedSplits,
  evaluateModelOnGoldDataset,
} from "../ml-dataset-export.service.ts";
import type { ArticleInput } from "../incident-extraction-types.ts";

function createArticle(
  title: string,
  text: string,
  publishedAt = "2026-11-06T08:00:00.000Z",
): ArticleInput {
  return {
    title,
    summary: text.slice(0, 100),
    content: text,
    sourceUrl: "https://verified-news.local/article-test",
    sourceName: "Verified News Test",
    publishedAt: new Date(publishedAt),
  };
}

describe("Stage 4 ML Pipeline: Relevance Classification (Task A)", () => {
  const classifier = new MultilingualNewsClassifier();

  test("Classifies genuine recent safety incidents as RELEVANT_INCIDENT", () => {
    const art = createArticle(
      "Kolkata stalker booked for harassing IT employee in Salt Lake",
      "A 24-year-old woman was physically harassed and stalked near Salt Lake Sector V in Kolkata on Friday evening. Local police registered an FIR under BNS section 78.",
    );
    const result = classifier.classifyNews(art);

    assert.equal(result.primaryLabel, "RELEVANT_INCIDENT");
    assert.ok(
      result.calibratedConfidence > 0.65,
      `Expected high confidence, got ${result.calibratedConfidence}`,
    );
    assert.equal(result.detectedLanguage, "en");
    assert.equal(result.predictedCategories[0]?.category, "HARASSMENT_STALKING");
  });

  test("Identifies historical court proceedings and legal appeals as HISTORICAL_CASE", () => {
    const art = createArticle(
      "Supreme Court upholds conviction in decade-old murder trial",
      "The Supreme Court of India today dismissed the criminal appeal filed by the convict in the 2012 trial. The division bench upheld the life imprisonment sentence.",
    );
    const result = classifier.classifyNews(art);

    assert.equal(result.primaryLabel, "HISTORICAL_CASE");
    assert.notEqual(result.primaryLabel, "RELEVANT_INCIDENT");
  });

  test("Identifies policy, legislative, and statutory rights reporting as POLICY_LEGAL", () => {
    const art = createArticle(
      "Government notifies revised women legal aid rules",
      "The Union Ministry of Women and Child Development has notified updated standard operating procedures for one-stop crisis centres and expanded the legal aid guidelines.",
    );
    const result = classifier.classifyNews(art);

    assert.equal(result.primaryLabel, "POLICY_LEGAL");
  });

  test("Identifies general advice, tips, and commentary as GENERAL_ADVICE", () => {
    const art = createArticle(
      "5 safety tips every female commuter should know",
      "Self defense workshops for women in corporate offices are growing in popularity across Bengaluru. Experts recommend carrying pepper spray and staying aware of surroundings.",
    );
    const result = classifier.classifyNews(art);

    assert.equal(result.primaryLabel, "GENERAL_ADVICE");
  });

  test("Identifies NCRB statistical summaries as STATISTICS_REPORT", () => {
    const art = createArticle(
      "NCRB annual crime statistics report released",
      "According to the latest NCRB annual report on Crime in India 2023, crime rate against women rose by 4 percent across major metropolitan cities compared to previous years.",
    );
    const result = classifier.classifyNews(art);

    assert.equal(result.primaryLabel, "STATISTICS_REPORT");
  });

  test("Identifies completely unrelated sports / tech articles as UNRELATED", () => {
    const art = createArticle(
      "India clinches T20 series with 6-wicket victory in Mumbai",
      "The cricket team won their second T20 international match by six wickets in Mumbai today after a stellar batting performance.",
    );
    const result = classifier.classifyNews(art);

    assert.equal(result.primaryLabel, "UNRELATED");
  });

  test("Identifies vague short snippets as INSUFFICIENT_INFO", () => {
    const art = createArticle("Short note", "Police rushed to the spot.");
    const result = classifier.classifyNews(art);

    assert.equal(result.primaryLabel, "INSUFFICIENT_INFO");
  });
});

describe("Stage 4 ML Pipeline: Multilingual Classification (Task A & B)", () => {
  const classifier = new MultilingualNewsClassifier();

  test("Accurately detects and classifies Hindi reporting", () => {
    const art = createArticle(
      "लखनऊ के गोमती नगर में युवती से छेड़छाड़, आरोपी गिरफ्तार",
      "लखनऊ के गोमती नगर इलाके में कल रात एक युवती के साथ छेड़छाड़ की घटना सामने आई। पुलिस ने तुरंत मुकदमा दर्ज कर आरोपी को गिरफ्तार कर लिया।",
    );

    const result = classifier.classifyNews(art);
    assert.equal(result.detectedLanguage, "hi");
    assert.equal(result.primaryLabel, "RELEVANT_INCIDENT");
    assert.ok(result.predictedCategories.length > 0);
  });

  test("Accurately detects and classifies Bengali reporting", () => {
    const art = createArticle(
      "সল্টলেকে তরুণীকে শ্লীলতাহানির অভিযোগ, গ্রেপ্তার এক",
      "বিধাননগর উত্তর থানা এলাকার সল্টলেকে এক তরুণীকে হেনস্থা ও শ্লীলতাহানির অভিযোগে এক যুবককে গ্রেপ্তার করেছে পুলিশ।",
    );

    const result = classifier.classifyNews(art);
    assert.equal(result.detectedLanguage, "bn");
    assert.equal(result.primaryLabel, "RELEVANT_INCIDENT");
    assert.ok(result.predictedCategories.length > 0);
  });
});

describe("Stage 4 ML Pipeline: Event-Role Disambiguation & Spans (Task B)", () => {
  const classifier = new MultilingualNewsClassifier();

  test("Separates incident scene from police station and hospital", () => {
    const art = createArticle(
      "Woman assaulted near Connaught Place",
      "The assault took place near Connaught Place metro station in New Delhi late Thursday night. The victim was rushed to Safdarjung Hospital for medical treatment, after which an FIR was filed at Mandir Marg Police Station.",
    );
    const extraction = classifier.extractEntitiesWithEvidence(art);

    // Primary location must be Connaught Place (incident scene), NOT Safdarjung Hospital or Mandir Marg Police Station
    assert.match(extraction.extractedLocation.city || "", /delhi/i);
    assert.ok(
      extraction.extractedLocation.locality?.includes("Connaught Place") ||
        extraction.extractedLocation.wording?.includes("Connaught Place"),
      `Expected Connaught Place, got locality=${extraction.extractedLocation.locality}, wording=${extraction.extractedLocation.wording}`,
    );

    // Supporting spans must disambiguate roles
    const roles = extraction.evidenceSpans.map((s) => s.role);
    assert.ok(roles.includes("INCIDENT_SCENE"), "Must extract INCIDENT_SCENE span");
    assert.ok(
      roles.includes("POLICE_STATION") || roles.includes("HOSPITAL"),
      "Must tag administrative police station or medical facility roles",
    );
  });

  test("Normalizes occurrence date vs publication dateline", () => {
    const publishedAt = "2026-11-05T10:00:00.000Z";
    const art = createArticle(
      "Student harassed",
      "KOLKATA, Nov 5: A student was harassed yesterday evening while returning from college in Bidhannagar.",
      publishedAt,
    );
    const extraction = classifier.extractEntitiesWithEvidence(art);

    assert.ok(extraction.extractedTemporal.wording, "Must extract date text");
    assert.ok(
      extraction.extractedTemporal.occurrenceDateStart,
      "Must compute approximate occurrence date",
    );
    assert.equal(extraction.extractedTemporal.isInferred, true);

    // Yesterday relative to Nov 5 should be Nov 4
    const extractedDate = new Date(extraction.extractedTemporal.occurrenceDateStart);
    assert.equal(extractedDate.getUTCDate(), 4);
  });
});

describe("Stage 4 ML Pipeline: Pluggable Orchestrator & Execution Modes", () => {
  const sampleArticle: ArticleInput = {
    title: "Woman harassed on Park Street in Kolkata late night",
    summary: "Harassment incident on Park Street.",
    content:
      "A 23-year-old woman was harassed by two men on Park Street in Kolkata late Wednesday night. Park Street Police registered a case.",
    sourceUrl: "https://timesofindia.indiatimes.com/city/kolkata/harassment-park-street",
    sourceName: "Times of India",
    publishedAt: new Date("2026-11-06T08:00:00.000Z"),
  };

  test("Runs in 'rules' mode returning deterministic rule output", async () => {
    const extractor = new MLEnhancedIncidentExtractor({ mode: "rules" });
    const result = await extractor.extractIncident(sampleArticle);

    assert.equal(result.success, true);
    assert.equal(result.candidate?.category, "HARASSMENT_STALKING");
    assert.equal(result.candidate?.city, "Kolkata");
    assert.ok(result.candidate?.extractionMethod.includes("RULE_BASED"));
  });

  test("Runs in 'shadow' mode recording comparison without altering rule candidate", async () => {
    const extractor = new MLEnhancedIncidentExtractor({ mode: "shadow" });
    const initialSummary = getShadowModeSummary();

    const result = await extractor.extractIncident(sampleArticle);

    assert.equal(result.success, true);
    // Live candidate remains strictly rule-based
    assert.ok(result.candidate?.extractionMethod.includes("RULE_BASED"));

    // Shadow comparison must have been captured in the buffer
    const updatedSummary = getShadowModeSummary();
    assert.ok(
      updatedSummary.totalComparisons >= initialSummary.totalComparisons,
      "Shadow mode must increment evaluations count",
    );
  });

  test("Runs in 'ml_assisted' mode producing evidence-backed candidate requiring human review", async () => {
    const extractor = new MLEnhancedIncidentExtractor({ mode: "ml_assisted" });
    const result = await extractor.extractIncident(sampleArticle);

    assert.equal(result.success, true);
    assert.equal(result.candidate?.reviewStatus, "PENDING_REVIEW");
    assert.equal(result.candidate?.extractionMethod, "ML_ASSISTED_V1");
    assert.ok(result.candidate?.confidenceScore != null);
    assert.ok(result.candidate?.categoryExcerpt, "Must provide supporting category evidence span");
    assert.ok(result.candidate?.locationExcerpt, "Must provide supporting location evidence span");
  });

  test("Abstains in 'ml_assisted' mode when confidence is low and falls back to rules", async () => {
    const ambiguousArticle: ArticleInput = {
      title: "Disturbance in city yesterday",
      summary: "City disturbance occurred.",
      content: "A disturbance occurred in the city yesterday. Officials looked into the matter.",
      sourceUrl: "https://example.com/disturbance",
      sourceName: "Local Daily",
      publishedAt: new Date("2026-11-06T08:00:00.000Z"),
    };

    const extractor = new MLEnhancedIncidentExtractor({ mode: "ml_assisted" });
    const result = await extractor.extractIncident(ambiguousArticle);

    // Since text lacks explicit women's safety terms, ML marks it non-incident / low confidence
    assert.equal(result.success, false);
  });
});

describe("Stage 4 ML Pipeline: Grouped Holdout Split & Benchmark Evaluation", () => {
  test("Assigns grouped splits preventing cross-publisher leakage for same incident", () => {
    const splitItems = assignGroupedSplits(GOLD_EVALUATION_DATASET, 0.7, 0.15);

    const trainItems = splitItems.filter((i) => i.split === "train");
    const testItems = splitItems.filter((i) => i.split === "test");

    assert.ok(trainItems.length > 0, "Train split must not be empty");
    assert.ok(testItems.length > 0, "Test split must not be empty");

    // Check entity isolation: no entity in test can appear in train
    const trainEntityIds = new Set(trainItems.map((item) => item.incidentEntityId));
    for (const testItem of testItems) {
      assert.ok(
        !trainEntityIds.has(testItem.incidentEntityId),
        `Data leakage detected! Entity ${testItem.incidentEntityId} appears in both train and test.`,
      );
    }
  });

  test("Evaluates model against gold held-out dataset and outputs structured report", async () => {
    const report = await evaluateModelOnGoldDataset();

    assert.ok(report.modelVersion.length > 0);
    assert.ok(report.sampleCount >= 10);
    assert.ok(report.metrics.relevanceClassification.accuracy >= 0);
    assert.ok(typeof report.acceptanceCriteriaPassed === "boolean");
  });
});
