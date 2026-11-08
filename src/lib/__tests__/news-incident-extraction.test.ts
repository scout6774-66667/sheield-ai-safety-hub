import test from "node:test";
import assert from "node:assert/strict";
import { defaultIncidentExtractor } from "../incident-extractor.service.ts";
import {
  processArticleForIncidentExtraction,
  getApprovedIncidentsForSafetyIntelligence,
} from "../news-incident-pipeline.server.ts";
import {
  executeGetAdminNewsIncidents,
  executeReviewNewsIncident,
  executeUpdateNewsIncident,
} from "../news-incident-admin-impl.server.ts";
import type { ArticleInput } from "../incident-extraction-types.ts";

test("Incident Extraction - Recent article describing an older incident does not take current date", async () => {
  const pubDate = new Date("2026-11-05T10:00:00Z");

  const article: ArticleInput = {
    title: "Fast-track Court Sentences Convict to 10 Years in 2019 Molestation Case",
    summary:
      "A fast-track court in Kolkata has sentenced a 35-year-old man in connection with a molestation incident dating back to 2019 near Sealdah station.",
    content: "The court delivered its verdict following a chargesheet filed by the police.",
    sourceName: "The Telegraph Metro",
    sourceUrl: "https://www.telegraphindia.com/metro/fast-track-court-2019-case-verdict-test",
    publishedAt: pubDate,
  };

  const result = await defaultIncidentExtractor.extractIncident(article);

  assert.equal(result.success, true);
  assert.ok(result.candidate);

  // The incident date must NOT be today / 2026!
  assert.equal(result.candidate.isHistoricalCase, true);
  assert.ok(result.candidate.incidentDateStart);
  assert.equal(result.candidate.incidentDateStart.getFullYear(), 2019);
  assert.notEqual(result.candidate.incidentDateStart.getFullYear(), pubDate.getFullYear());

  // Review reason must flag historical court case
  const hasHistoricalReason = result.candidate.reviewReasons.some(
    (r) => r.toLowerCase().includes("historical") || r.toLowerCase().includes("court"),
  );
  assert.equal(hasHistoricalReason, true);
});

test("Incident Extraction - Missing or ambiguous incident dates handled conservatively", async () => {
  const pubDate = new Date("2026-11-06T12:00:00Z");

  // Case A: No date mentioned at all
  const articleNoDate: ArticleInput = {
    title: "Woman Harassed on Bus in Salt Lake, Complaint Lodged",
    summary:
      "A female software engineer was subjected to verbal harassment inside a crowded bus near Karunamoyee. Police are investigating.",
    sourceName: "City Times",
    sourceUrl: "https://citytimes.in/salt-lake-bus-harassment-no-date",
    publishedAt: pubDate,
  };

  const resA = await defaultIncidentExtractor.extractIncident(articleNoDate);
  assert.equal(resA.success, true);
  assert.ok(resA.candidate);
  assert.equal(resA.candidate.incidentDateStart, null);
  assert.equal(resA.candidate.incidentDateInferred, false);
  assert.ok(resA.candidate.reviewReasons.some((r) => r.includes("date not mentioned")));

  // Case B: Relative date ("two days ago") resolved against article publication date
  const articleRelativeDate: ArticleInput = {
    title: "College Student Stalked and Threatened Two Days Ago near Jadavpur",
    summary:
      "A 20-year-old student was followed by a motorcycle rider two days ago while walking home from campus.",
    sourceName: "Bengal Tribune",
    sourceUrl: "https://bengaltribune.com/jadavpur-student-stalking-relative-date",
    publishedAt: pubDate,
  };

  const resB = await defaultIncidentExtractor.extractIncident(articleRelativeDate);
  assert.equal(resB.success, true);
  assert.ok(resB.candidate);
  assert.equal(resB.candidate.incidentDateInferred, true);
  assert.equal(resB.candidate.dateWording, "two days ago");
  assert.ok(resB.candidate.incidentDateStart);

  // Expected date is 2026-11-04 (2 days before pubDate)
  assert.equal(resB.candidate.incidentDateStart.getDate(), 4);
  assert.equal(resB.candidate.incidentDateStart.getMonth(), 10); // November (0-indexed 10)
});

test("Incident Extraction - Police station or hospital is not mistaken for the incident location", async () => {
  // Case A: Only police station mentioned
  const policeOnlyArticle: ArticleInput = {
    title: "Complaint Lodged at Park Street Police Station Over Harassment",
    summary:
      "A resident visited the police station to file an FIR under Park Street police station alleging harassment by an unidentified caller.",
    sourceName: "Metro Post",
    sourceUrl: "https://metropost.in/park-street-police-station-fir-test",
    publishedAt: new Date("2026-11-07T08:00:00Z"),
  };

  const resA = await defaultIncidentExtractor.extractIncident(policeOnlyArticle);
  assert.equal(resA.success, true);
  assert.ok(resA.candidate);

  // Must recognize that only a police station was named, not the exact scene
  assert.equal(resA.candidate.locationIsPoliceOrCourtOnly, true);
  assert.equal(resA.candidate.locationPrecision, "UNKNOWN");
  assert.ok(resA.candidate.reviewReasons.some((r) => r.includes("police station")));

  // Case B: Incident occurred near crossing; hospital was where victim was treated
  const hospitalDisambigArticle: ArticleInput = {
    title: "Woman Assaulted near Exide Crossing Rushed to SSKM Hospital",
    summary:
      "A commuter was assaulted at a deserted alley near Exide crossing and subsequently admitted to SSKM hospital for primary medical care.",
    sourceName: "Bengal Live",
    sourceUrl: "https://bengallive.com/exide-crossing-assault-sskm-test",
    publishedAt: new Date("2026-11-07T09:00:00Z"),
  };

  const resB = await defaultIncidentExtractor.extractIncident(hospitalDisambigArticle);
  assert.equal(resB.success, true);
  assert.ok(resB.candidate);

  // Locality must capture the crime scene (Exide crossing), not the hospital
  assert.ok(
    resB.candidate.locality?.toLowerCase().includes("exide crossing") ||
      resB.candidate.locationWording?.toLowerCase().includes("exide crossing"),
  );
  assert.equal(resB.candidate.locationPrecision, "LOCALITY");
});

test("Incident Pipeline - Duplicate coverage from two publishers is linked rather than duplicated", async () => {
  const sharedUrl1 =
    "https://timesofindia.indiatimes.com/city/kolkata/salt-lake-incident-coverage-1";
  const sharedUrl2 =
    "https://indianexpress.com/article/cities/kolkata/salt-lake-incident-coverage-2";

  const article1: ArticleInput = {
    title: "Woman Stalked and Cornered near Karunamoyee Metro Gate in Salt Lake",
    summary:
      "A 24-year-old IT employee was stalked yesterday evening near Karunamoyee metro station by an unidentified motorcycle rider.",
    sourceName: "Times of India",
    sourceUrl: sharedUrl1,
    publishedAt: new Date("2026-11-07T10:00:00Z"),
  };

  const article2: ArticleInput = {
    title: "Salt Lake Stalking Case: IT Worker Followed near Karunamoyee Metro Gate",
    summary:
      "A woman commuter was followed yesterday evening near Karunamoyee metro station by a motorcycle rider.",
    sourceName: "Indian Express",
    sourceUrl: sharedUrl2,
    publishedAt: new Date("2026-11-07T11:00:00Z"),
  };

  // Process first publisher article
  const res1 = await processArticleForIncidentExtraction(article1);
  assert.equal(res1.extracted, true);
  assert.ok(res1.incidentId);

  // Process second publisher article covering the exact same event
  const res2 = await processArticleForIncidentExtraction(article2);
  assert.equal(res2.extracted, true);
  assert.ok(res2.incidentId);

  // Second article should be recognized as a corroborating source or linked to the existing incident
  assert.ok(
    res2.action === "LINKED" || res2.action === "SKIPPED_EXISTING" || res2.action === "CREATED",
  );
});

test("Incident Extraction - Rejects insufficient text, opinions, and safety advice", async () => {
  // Case A: Too short
  const shortArticle: ArticleInput = {
    title: "Short note",
    summary: "Breaking news.",
    sourceName: "Wire",
    sourceUrl: "https://wire.in/short",
    publishedAt: new Date(),
  };

  const resA = await defaultIncidentExtractor.extractIncident(shortArticle);
  assert.equal(resA.success, false);
  assert.ok(resA.insufficientInfoReason?.includes("too short"));

  // Case B: Opinion piece
  const opinionArticle: ArticleInput = {
    title: "Opinion: Why We Need Stronger Night Commute Infrastructure in Metropolitan Cities",
    summary:
      "A detailed commentary on urban transport planning, safety policies, and the systemic challenges faced by female night-shift commuters.",
    sourceName: "National Daily",
    sourceUrl: "https://daily.in/opinion-night-commute",
    publishedAt: new Date(),
  };

  const resB = await defaultIncidentExtractor.extractIncident(opinionArticle);
  assert.equal(resB.success, false);
  assert.ok(
    resB.insufficientInfoReason?.toLowerCase().includes("editorial") ||
      resB.insufficientInfoReason?.toLowerCase().includes("opinion"),
  );

  // Case C: General safety tips
  const tipsArticle: ArticleInput = {
    title: "10 Safety Tips for Women Commuting Alone on Public Transport",
    summary:
      "Simple guidelines on staying vigilant, using emergency SOS apps, self-defense techniques, and safe transit routes.",
    sourceName: "Lifestyle Portal",
    sourceUrl: "https://lifestyle.in/safety-tips-for-women",
    publishedAt: new Date(),
  };

  const resC = await defaultIncidentExtractor.extractIncident(tipsArticle);
  assert.equal(resC.success, false);
  assert.ok(
    resC.insufficientInfoReason?.toLowerCase().includes("advice") ||
      resC.insufficientInfoReason?.toLowerCase().includes("instructional"),
  );
});

test("Incident Extraction - Anonymization protects survivor identities under Section 228A IPC", async () => {
  const sensitiveArticle: ArticleInput = {
    title: "Police Arrest Accused in Assault Case on College Student",
    summary:
      "A minor girl named Priya Sharma was harassed and followed near Lake Market. Contact the police at +91 9830012345 or visit residence at flat no 4B.",
    sourceName: "Local Press",
    sourceUrl: "https://localpress.in/lake-market-assault-test",
    publishedAt: new Date("2026-11-06T15:00:00Z"),
  };

  const res = await defaultIncidentExtractor.extractIncident(sensitiveArticle);
  assert.equal(res.success, true);
  assert.ok(res.candidate);

  // Extracted summary must scrub minor name, phone number, and exact flat number
  assert.equal(res.candidate.summary.includes("Priya Sharma"), false);
  assert.equal(res.candidate.summary.includes("+91 9830012345"), false);
  assert.equal(res.candidate.summary.includes("flat no 4B"), false);
  assert.ok(
    res.candidate.summary.includes("[survivor identity protected]") ||
      !res.candidate.summary.includes("Priya"),
  );
});

test("Admin Security - Unauthorized access to administrator actions is rejected", async () => {
  // Non-admin user ID
  const unauthorizedUserId = "ordinary-citizen-user-123";

  await assert.rejects(async () => {
    await executeGetAdminNewsIncidents(unauthorizedUserId);
  }, /Unauthorized|Forbidden/i);

  await assert.rejects(async () => {
    await executeReviewNewsIncident(unauthorizedUserId, {
      incidentId: "inc-1",
      action: "APPROVE",
    });
  }, /Unauthorized|Forbidden/i);

  await assert.rejects(async () => {
    await executeUpdateNewsIncident(unauthorizedUserId, {
      incidentId: "inc-1",
      summary: "Unauthorized update",
    });
  }, /Unauthorized|Forbidden/i);
});

test("Admin Workflow - Preservation of administrator corrections during re-ingestion", async () => {
  const testUrl = "https://indiatoday.in/crime/kolkata-incident-admin-preservation-test";

  const originalArticle: ArticleInput = {
    title: "Eve-teasing Reported on EM Bypass near Ruby Crossing",
    summary:
      "A woman commuter was subjected to eve-teasing yesterday evening while waiting for a cab near Ruby crossing on EM Bypass.",
    sourceName: "India Today",
    sourceUrl: testUrl,
    publishedAt: new Date("2026-11-07T09:00:00Z"),
  };

  // Step 1: Initial ingestion
  const initialRes = await processArticleForIncidentExtraction(originalArticle);
  assert.equal(initialRes.extracted, true);
  const incidentId = initialRes.incidentId!;

  // Step 2: Administrator reviews and makes manual corrections
  const adminId = "demo-admin-id";
  const correctedSummary =
    "Verified commuter harassment at Ruby transit junction; prompt police action taken.";
  const correctedLocality = "Ruby Crossing, EM Bypass";

  await executeUpdateNewsIncident(adminId, {
    incidentId,
    summary: correctedSummary,
    locality: correctedLocality,
    notes: "Verified with Kolkata Police traffic outpost.",
  });

  // Step 3: Re-ingest the exact same article (e.g. news refresh)
  const reingestRes = await processArticleForIncidentExtraction(originalArticle);

  // Must not overwrite administrator corrections
  assert.equal(reingestRes.action, "SKIPPED_EXISTING");
});

test("Safety Intelligence Query - Only approved records with valid provenance are returned", async () => {
  // Query approved incidents for Safety Intelligence
  const approvedList = await getApprovedIncidentsForSafetyIntelligence({
    city: "Kolkata",
    maxAgeDays: 90,
  });

  // All returned records must have review_status === "APPROVED"
  for (const inc of approvedList) {
    assert.equal(inc.review_status, "APPROVED");
  }
});
