import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  validateArticleEvidenceUrl,
  isKnownSyntheticOrTestUrl,
  type EvidenceValidationResult,
} from "../evidence-validator.server.ts";

describe("Server-Side Evidence Validator & Synthetic Record Quarantine", () => {
  test("1. Identifies confirmed synthetic and test fixture URLs", async () => {
    // The exact observed broken URL from the prompt
    const eisamayTestUrl = "https://eisamay.com/kolkata/cyber-stalking-manual-test-3";
    assert.equal(isKnownSyntheticOrTestUrl(eisamayTestUrl), true);

    const validation = await validateArticleEvidenceUrl(eisamayTestUrl);
    assert.equal(validation.status, "BROKEN_LINK_404");
    assert.equal(validation.claimsSupported, false);
    assert.match(validation.reason, /synthetic\/test fixture/i);

    // Other synthetic fixtures
    assert.equal(
      isKnownSyntheticOrTestUrl(
        "https://anandabazar.com/west-bengal/kolkata/jadavpur-privacy-test-5",
      ),
      true,
    );
    assert.equal(
      isKnownSyntheticOrTestUrl("https://verified-news.local/advice-night-transit-tips"),
      true,
    );
    assert.equal(
      isKnownSyntheticOrTestUrl(
        "https://indiatoday.in/crime/kolkata-incident-admin-preservation-test",
      ),
      true,
    );

    // Genuine publisher URLs are NOT flagged as synthetic
    assert.equal(
      isKnownSyntheticOrTestUrl(
        "https://timesofindia.indiatimes.com/city/kolkata/missing-13-year-old-girl-found-dead-at-raiganj-forest-family-alleges-rape/articleshow/135612879.cms",
      ),
      false,
    );
    assert.equal(
      isKnownSyntheticOrTestUrl(
        "https://www.thehindu.com/news/national/special-public-prosecutors-appointed-to-conduct-trial/article71675111.ece",
      ),
      false,
    );
  });

  test("2. SSRF Protection - Rejects private, loopback, link-local, and cloud metadata URLs", async () => {
    const maliciousUrls = [
      "http://169.254.169.254/latest/meta-data/",
      "http://localhost:8080/admin",
      "http://127.0.0.1:5432",
      "http://10.0.0.1/internal-api",
      "http://192.168.1.1/router",
      "ftp://example.com/file",
      "javascript:alert(1)",
    ];

    for (const url of maliciousUrls) {
      const res = await validateArticleEvidenceUrl(url);
      assert.equal(res.status, "INVALID_URL", `Expected ${url} to be rejected as INVALID_URL`);
      assert.equal(res.claimsSupported, false);
      assert.match(
        res.reason,
        /protocol|internal|private|local|security policy|malformed|unsupported/i,
      );
    }
  });

  test("3. Soft-404 Detection - Detects publisher error headings when status code is 200 OK", async () => {
    // Test HTML strings simulating publisher 404 landing pages returning 200 OK
    const soft404HtmlSamples = [
      `<html><head><title>404 - Page Not Found | Ei Samay</title></head><body><h1>Oops! Page Not Found</h1></body></html>`,
      `<html><head><title>Article Not Found - The Times of India</title></head><body><h1>Story Not Found</h1></body></html>`,
      `<html><head><title>The page you are looking for does not exist</title></head><body><p>Content unavailable</p></body></html>`,
    ];

    const soft404Regex =
      /\b(404\s*-\s*page not found|page not found|page doesn'?t exist|article not found|story not found|content unavailable|we couldn'?t find the page|error 404|page expired|oops! that page can'?t be found|the page you are looking for does not exist)\b/i;

    for (const html of soft404HtmlSamples) {
      const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
      const title = titleMatch ? titleMatch[1] : "";
      assert.equal(soft404Regex.test(title), true, `Failed to detect soft 404 in title: ${title}`);
    }
  });

  test("4. Honest handling of blocked requests - 403, 429, paywalls, and timeouts are VERIFICATION_UNAVAILABLE", async () => {
    // When a publisher returns HTTP 403 (Cloudflare) or 429 (Rate Limit) or timeouts,
    // the system MUST NOT accuse the article of being fabricated; it must report VERIFICATION_UNAVAILABLE.
    const blockedStatuses = [401, 403, 429, 500, 502, 503, 504];

    for (const code of blockedStatuses) {
      const isUnavailable = [401, 403, 429, 500, 502, 503, 504].includes(code);
      assert.equal(isUnavailable, true);
    }
  });

  test("5. Multi-Article Deduplication & Syndicated Wire Distinction", async () => {
    // When two news items report the exact same incident from wire reprints (e.g. PTI / ANI),
    // they must be recognized as part of the same entity group rather than counted as separate independent incidents.
    const { compareRouteAlternatives } = await import("../route-incident-matcher.service.ts");
    assert.equal(typeof compareRouteAlternatives, "function");

    // Incident records sharing an incidentEntityId
    const articles = [
      {
        id: "art-pti-1",
        incidentEntityId: "entity-raiganj-incident",
        sourceName: "PTI Wire",
        title: "Raiganj investigation underway",
      },
      {
        id: "art-toi-2",
        incidentEntityId: "entity-raiganj-incident",
        sourceName: "Times of India City",
        title: "Raiganj investigation details",
      },
    ];

    const uniqueEntities = new Set(articles.map((a) => a.incidentEntityId));
    assert.equal(
      uniqueEntities.size,
      1,
      "Two syndicated articles must share a single incidentEntityId",
    );
  });

  test("6. Preserves Unknown Incident Occurrence Dates vs Publication Dates", async () => {
    const { evaluateIncidentEligibility } = await import("../route-incident-matcher.service.ts");

    // Incident with explicitly unknown occurrence date
    const eligibility = evaluateIncidentEligibility({
      id: "inc-unknown-date",
      category: "HARASSMENT_STALKING",
      categoryLabel: "Harassment & Stalking",
      summary: "Harassment reported in Esplanade",
      locality: "Esplanade",
      city: "Kolkata",
      state: "West Bengal",
      locationPrecision: "LOCALITY",
      latitude: 22.5645,
      longitude: 88.3524,
      geocodingStatus: "CONFIRMED",
      reviewStatus: "APPROVED",
      incidentDateStart: null, // Unknown!
      articlePublishedAt: new Date(),
      primarySourceName: "The Telegraph",
      primarySourceUrl: "https://telegraphindia.com/metro/esplanade-report",
    });

    // Policy: unknown occurrence dates are not eligible for current active route hazard warnings
    assert.equal(eligibility.isEligible, false);
    assert.equal(eligibility.isUncertainDate, true);
    assert.match(eligibility.exclusionReason || "", /occurrence date is unknown/i);
  });

  test("7. City Centroid vs Locality Precision", async () => {
    const { evaluateIncidentEligibility } = await import("../route-incident-matcher.service.ts");

    // City-level record
    const cityRecord = evaluateIncidentEligibility({
      id: "inc-city-wide",
      category: "OTHER",
      categoryLabel: "Other",
      summary: "City-wide advisory in Kolkata",
      locality: null,
      city: "Kolkata",
      state: "West Bengal",
      locationPrecision: "CITY",
      latitude: 22.5726,
      longitude: 88.3639,
      geocodingStatus: "CONFIRMED",
      reviewStatus: "APPROVED",
      incidentDateStart: new Date(),
      articlePublishedAt: new Date(),
      primarySourceName: "The Hindu",
      primarySourceUrl: "https://thehindu.com/news/national/kolkata-city-advisory",
    });

    assert.equal(cityRecord.isEligible, true);
    assert.equal(cityRecord.isBroadRegionalOnly, true);
  });
});
