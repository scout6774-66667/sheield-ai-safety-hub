import test from "node:test";
import assert from "node:assert/strict";
import { checkRateLimit } from "../rate-limit.server.ts";

test("Plate Verification - Indian Standard RTO Format Normalization & Validation", () => {
  const rtoRegex = /^[A-Z]{2}[0-9]{1,2}[A-Z]{0,3}[0-9]{4}$/;

  const validRtoPlates = [
    "WB06AB1234",
    "GJ13NN4241",
    "DL1CAB1234",
    "MH12AB5678",
    "HR26DQ5551",
    "KA01MJ9999",
  ];

  for (const plate of validRtoPlates) {
    const clean = plate.trim().toUpperCase().replace(/\s+/g, "");
    assert.equal(rtoRegex.test(clean), true, `Expected valid RTO plate: ${plate}`);
  }
});

test("Plate Verification - Bharat Series (BH) Format Normalization & Validation", () => {
  const bhRegex = /^[0-9]{2}BH[0-9]{4}[A-Z]{1,2}$/;

  const validBhPlates = ["22BH1234AA", "21BH6543B", "23BH9876C", "24BH0001Z"];

  for (const plate of validBhPlates) {
    const clean = plate.trim().toUpperCase().replace(/\s+/g, "");
    assert.equal(bhRegex.test(clean), true, `Expected valid BH-series plate: ${plate}`);
  }
});

test("Plate Verification - Distinguishes Match, Mismatch, and Missing Booking Registration", () => {
  function verifyPlateAgainstBooking(detectedPlate: string, bookedVehicleNumber: string | null) {
    const cleanDetected = detectedPlate.trim().toUpperCase().replace(/\s+/g, "");
    const cleanBooked = bookedVehicleNumber
      ? bookedVehicleNumber.trim().toUpperCase().replace(/\s+/g, "")
      : "";

    if (!cleanBooked) {
      return { match_status: "NO_BOOKING", matched: false };
    }
    if (cleanDetected === cleanBooked) {
      return { match_status: "MATCHED", matched: true };
    }
    return { match_status: "MISMATCHED", matched: false };
  }

  // Case 1: Matching
  const matchRes = verifyPlateAgainstBooking("wb 06 ab 1234", "WB06AB1234");
  assert.equal(matchRes.match_status, "MATCHED");
  assert.equal(matchRes.matched, true);

  // Case 2: Mismatched
  const mismatchRes = verifyPlateAgainstBooking("GJ13NN4241", "WB06AB1234");
  assert.equal(mismatchRes.match_status, "MISMATCHED");
  assert.equal(mismatchRes.matched, false);

  // Case 3: Missing booking information (must not trigger mismatch alert)
  const noBookingRes = verifyPlateAgainstBooking("GJ13NN4241", "");
  assert.equal(noBookingRes.match_status, "NO_BOOKING");
  assert.equal(noBookingRes.matched, false);
});

test("Plate Verification - Rate Limiting Prevents Subprocess Abuse", () => {
  const testId = "test_user_rate_limit_" + Date.now();
  const opts = { windowMs: 1000, maxRequests: 3, keyPrefix: "plate_test" };

  assert.equal(checkRateLimit(testId, opts).allowed, true);
  assert.equal(checkRateLimit(testId, opts).allowed, true);
  assert.equal(checkRateLimit(testId, opts).allowed, true);

  // 4th request exceeds maxRequests = 3
  const blocked = checkRateLimit(testId, opts);
  assert.equal(blocked.allowed, false);
  assert.ok((blocked.retryAfterSec || 0) > 0);
});

test("Plate Verification - Candidate Ranking Prioritizes Valid Format and High Combined Confidence", () => {
  const candidates = [
    {
      normalized_registration: "GJ16BB0826",
      is_valid_format: true,
      detection_confidence: 0.9142,
      ocr_confidence: 0.9708,
    },
    {
      normalized_registration: "MH12JM1521",
      is_valid_format: true,
      detection_confidence: 0.8641,
      ocr_confidence: 0.987,
    },
    {
      normalized_registration: "RANDOM99",
      is_valid_format: false,
      detection_confidence: 0.95,
      ocr_confidence: 0.4,
    },
  ];

  // Primary selection metric: valid format first, then det_conf * ocr_conf
  const ranked = [...candidates].sort((a, b) => {
    if (a.is_valid_format !== b.is_valid_format) {
      return a.is_valid_format ? -1 : 1;
    }
    return b.detection_confidence * b.ocr_confidence - a.detection_confidence * a.ocr_confidence;
  });

  assert.equal(ranked[0].normalized_registration, "GJ16BB0826");
  assert.equal(ranked[1].normalized_registration, "MH12JM1521");
  assert.equal(ranked[2].normalized_registration, "RANDOM99");
});

test("Evidence-Backed Assessment - Booking Comparison Logic & Source Attribution", async () => {
  const { compareRegistrationWithBooking, normalizeRegistrationNumber } =
    await import("../ride-safety-assessment.ts");

  // Normalization check
  assert.equal(normalizeRegistrationNumber(" wb-06 ab 1234 "), "WB06AB1234");
  assert.equal(normalizeRegistrationNumber("22-bh-1234-aa"), "22BH1234AA");

  // Case A: Matching with user-entered booking
  const matchResult = compareRegistrationWithBooking("WB 06 AB 1234", "wb06ab1234", false);
  assert.equal(matchResult.status, "MATCHED");
  assert.equal(matchResult.is_matched, true);
  assert.equal(matchResult.source, "USER_ENTERED");
  assert.equal(matchResult.message, "Matches entered booking (WB06AB1234)");

  // Case B: Mismatched with user-entered booking
  const mismatchResult = compareRegistrationWithBooking("GJ13NN4241", "WB06AB1234", false);
  assert.equal(mismatchResult.status, "MISMATCHED");
  assert.equal(mismatchResult.is_matched, false);
  assert.equal(mismatchResult.source, "USER_ENTERED");
  assert.ok(mismatchResult.message.includes("Does not match entered booking"));

  // Case C: Missing booking registration
  const noBookingResult = compareRegistrationWithBooking("GJ13NN4241", "", false);
  assert.equal(noBookingResult.status, "BOOKING_REQUIRED");
  assert.equal(noBookingResult.is_matched, false);
  assert.equal(noBookingResult.message, "Booking registration required");

  // Case D: Provider-verified integration attribution
  const providerMatch = compareRegistrationWithBooking("WB06AB1234", "WB06AB1234", true);
  assert.equal(providerMatch.source, "PROVIDER_API");
  assert.ok(providerMatch.message.includes("Verified match via ride provider"));
});

test("Evidence-Backed Assessment - Government Registry Lookup States", async () => {
  const { performRegistryLookup } = await import("../ride-safety-assessment.ts");

  // 1. Unconfigured integration returns UNAVAILABLE (Integration pending)
  const unconfiguredRes = await performRegistryLookup("WB06AB1234", {
    apiUrl: "",
    apiKey: "",
  });
  assert.equal(unconfiguredRes.status, "UNAVAILABLE");
  assert.ok(unconfiguredRes.message.includes("Integration pending"));

  // 2. Env variable presence alone shows configuration status, NEVER verified status
  const envOnlyRes = await performRegistryLookup("WB06AB1234", {
    apiUrl: "https://mock.gov.in/vahan",
    apiKey: "test_key",
    hasDocumentedSchema: false, // Schema/consent integration pending
    consentObtained: false,
  });
  assert.equal(envOnlyRes.status, "UNAVAILABLE");
  assert.ok(
    envOnlyRes.message.includes("Provider configured; endpoint and consent integration pending"),
  );

  // 3. HTTP 404 without explicit documentation definition is treated as PROVIDER_ERROR
  const mock404Fetch: any = async () => ({
    status: 404,
    ok: false,
    json: async () => ({}),
  });
  const notFoundEndpointRes = await performRegistryLookup("WB06AB1234", {
    apiUrl: "https://mock.gov.in/vahan",
    apiKey: "test_key",
    hasDocumentedSchema: true,
    consentObtained: true,
    docDefines404AsNotFound: false, // Provider doc does NOT define 404 as no record
    fetchImpl: mock404Fetch,
  });
  assert.equal(notFoundEndpointRes.status, "PROVIDER_ERROR");
  assert.ok(notFoundEndpointRes.message.includes("endpoint not found"));

  // 4. HTTP 404 WITH documented definition is interpreted as NO_RECORD
  const documentedNoRecordRes = await performRegistryLookup("WB06AB1234", {
    apiUrl: "https://mock.gov.in/vahan",
    apiKey: "test_key",
    hasDocumentedSchema: true,
    consentObtained: true,
    docDefines404AsNotFound: true, // Provider doc defines 404 as vehicle not found
    fetchImpl: mock404Fetch,
  });
  assert.equal(documentedNoRecordRes.status, "NO_RECORD");
  assert.ok(documentedNoRecordRes.message.includes("No registration record returned"));

  // 5. Authorization error (HTTP 401/403) returns PROVIDER_ERROR
  const mock401Fetch: any = async () => ({
    status: 401,
    ok: false,
    json: async () => ({}),
  });
  const authErrRes = await performRegistryLookup("WB06AB1234", {
    apiUrl: "https://mock.gov.in/vahan",
    apiKey: "bad_key",
    hasDocumentedSchema: true,
    consentObtained: true,
    fetchImpl: mock401Fetch,
  });
  assert.equal(authErrRes.status, "PROVIDER_ERROR");
  assert.ok(authErrRes.message.includes("authorization error"));

  // 6. Mock 200 response with validated schema returns VERIFIED
  const mock200Fetch: any = async () => ({
    status: 200,
    ok: true,
    json: async () => ({
      vehicle_class: "Motor Car (LMV)",
      state: "West Bengal RTO",
      source_agency: "Ministry of Road Transport (VAHAN)",
    }),
  });
  const verifiedRes = await performRegistryLookup("WB06AB1234", {
    apiUrl: "https://mock.gov.in/vahan",
    apiKey: "test_key",
    hasDocumentedSchema: true,
    consentObtained: true,
    fetchImpl: mock200Fetch,
  });
  assert.equal(verifiedRes.status, "VERIFIED");
  assert.equal(verifiedRes.source, "Ministry of Road Transport (VAHAN)");
  assert.ok(verifiedRes.message.includes("Motor Car (LMV)"));
});

test("Evidence-Backed Assessment - Driver Identity Evaluation & Configuration Status", async () => {
  const { evaluateDriverIdentity } = await import("../ride-safety-assessment.ts");

  // When no driver identity provider key is present
  const unconfigured = evaluateDriverIdentity({ apiKey: "" });
  assert.equal(unconfigured.status, "UNAVAILABLE");
  assert.ok(unconfigured.message.includes("Integration pending"));

  // When apiKey present but consent/schema adapter not implemented: shows configuration status, NEVER verified
  const envOnly = evaluateDriverIdentity({
    apiKey: "driver_id_secret_key",
    hasDocumentedSchema: false,
    consentObtained: false,
  });
  assert.equal(envOnly.status, "UNAVAILABLE");
  assert.ok(envOnly.message.includes("Provider configured; biometric consent flow pending"));

  // When fully implemented and consent obtained
  const configured = evaluateDriverIdentity({
    apiKey: "driver_id_secret_key",
    hasDocumentedSchema: true,
    consentObtained: true,
  });
  assert.equal(configured.status, "UNVERIFIED");
  assert.equal(configured.message, "Driver identity verification pending review");
});

test("Evidence-Backed Assessment - Moderated Community Complaints Evaluation", async () => {
  const { evaluateVehicleComplaints } = await import("../ride-safety-assessment.ts");

  // Mock DB with 0 reports: displays count, source, and 90-day coverage without converting absence into a safety claim
  const mockDbEmpty = {
    communityReport: {
      findMany: async () => [],
    },
  };
  const emptyRes = await evaluateVehicleComplaints("WB06AB1234", mockDbEmpty);
  assert.equal(emptyRes.status, "NO_REPORTS");
  assert.equal(emptyRes.count, 0);
  assert.equal(
    emptyRes.message,
    "0 reviewed complaints on record (SHEield Moderated Community Reports, Last 90 days)",
  );
  assert.equal(emptyRes.coverage_period, "Last 90 days");
  assert.equal(emptyRes.source, "SHEield Moderated Community Reports");

  // Mock DB: RESOLVED records without verification flag/count MUST be excluded
  const mockDbResolvedUnverified = {
    communityReport: {
      findMany: async () => [
        {
          id: "r-dismissed",
          title: "Inquiry about WB06AB1234",
          status: "RESOLVED",
          verification_count: 0,
          verified: false,
        },
      ],
    },
  };
  const dismissedRes = await evaluateVehicleComplaints("WB06AB1234", mockDbResolvedUnverified);
  assert.equal(dismissedRes.status, "NO_REPORTS");
  assert.equal(dismissedRes.count, 0);

  // Mock DB with 2 verified reports (one VERIFIED, one RESOLVED with verification_count > 0)
  const mockDbWithReports = {
    communityReport: {
      findMany: async () => [
        {
          id: "r1",
          title: "Rash driving by WB06AB1234",
          status: "VERIFIED",
          verification_count: 3,
        },
        {
          id: "r2",
          title: "Route deviation WB06AB1234",
          status: "RESOLVED",
          verification_count: 2,
        },
      ],
    },
  };
  const reportsRes = await evaluateVehicleComplaints("WB06AB1234", mockDbWithReports);
  assert.equal(reportsRes.status, "COMPLAINTS_FOUND");
  assert.equal(reportsRes.count, 2);
  assert.ok(reportsRes.message.includes("2 reviewed complaint(s) on record"));

  // Mock DB throwing error returns UNAVAILABLE
  const mockDbError = {
    communityReport: {
      findMany: async () => {
        throw new Error("Connection refused");
      },
    },
  };
  const errRes = await evaluateVehicleComplaints("WB06AB1234", mockDbError);
  assert.equal(errRes.status, "UNAVAILABLE");
  assert.equal(errRes.message, "Complaint database unavailable");
});

test("Evidence-Backed Assessment - Community Ratings & Prohibiting Invented Scores", async () => {
  const { evaluateCommunityRatings } = await import("../ride-safety-assessment.ts");

  const ratings = evaluateCommunityRatings();
  assert.equal(ratings.status, "NO_RATINGS");
  assert.equal(ratings.message, "No ratings available");
  assert.equal(ratings.rating_count, 0);
  assert.equal(ratings.rating, null);
});

test("Evidence-Backed Assessment - Verifies Accurate Language & Rejects Speculative Safety Claims", async () => {
  const { compareRegistrationWithBooking } = await import("../ride-safety-assessment.ts");

  const matchRes = compareRegistrationWithBooking("WB06AB1234", "WB06AB1234", false);
  assert.equal(matchRes.status, "MATCHED");
  assert.equal(matchRes.is_matched, true);

  // Must describe match against entered booking, not make broad 'safe to board' claims
  assert.ok(!matchRes.message.toLowerCase().includes("safe to board"));
  assert.ok(!matchRes.message.toLowerCase().includes("safe vehicle"));
  assert.equal(matchRes.message, "Matches entered booking (WB06AB1234)");

  // Booking required
  const noBookingRes = compareRegistrationWithBooking("WB06AB1234", "", false);
  assert.equal(noBookingRes.status, "BOOKING_REQUIRED");
  assert.equal(noBookingRes.is_matched, false);
  assert.equal(noBookingRes.message, "Booking registration required");
});

test("Verification Completion Indicator - Server-Calculated Count & Ring Proportion", async () => {
  const {
    compareRegistrationWithBooking,
    performRegistryLookup,
    evaluateDriverIdentity,
    calculateVerificationCompletion,
  } = await import("../ride-safety-assessment.ts");

  // Scenario 1: Only Booking Comparison Completed (Matched), Registry & Driver Unavailable
  const bookingMatch = compareRegistrationWithBooking("WB06AB1234", "WB06AB1234", false);
  const registryUnavailable = await performRegistryLookup("WB06AB1234", { apiUrl: "" });
  const driverUnavailable = evaluateDriverIdentity({ apiKey: "" });

  const completion1 = calculateVerificationCompletion(
    bookingMatch,
    registryUnavailable,
    driverUnavailable,
  );

  assert.equal(completion1.completed_count, 1);
  assert.equal(completion1.total_checks, 3);
  assert.equal(completion1.summary_text, "1/3 checks completed");
  assert.equal(completion1.percentage, 33);
  assert.equal(completion1.details.booking_comparison_completed, true);
  assert.equal(completion1.details.registry_lookup_completed, false);
  assert.equal(completion1.details.driver_identity_completed, false);

  // Dashoffset calculation check for 1/3 completion: 314 * (1 - 1/3) ~ 209
  const dashOffset1 = Math.round(
    314 * (1 - completion1.completed_count / completion1.total_checks),
  );
  assert.equal(dashOffset1, 209);

  // Scenario 2: Only Booking Comparison Completed (Mismatch)
  const bookingMismatch = compareRegistrationWithBooking("GJ13NN4241", "WB06AB1234", false);
  const completionMismatch = calculateVerificationCompletion(
    bookingMismatch,
    registryUnavailable,
    driverUnavailable,
  );
  assert.equal(completionMismatch.completed_count, 1);
  assert.equal(completionMismatch.summary_text, "1/3 checks completed");
  assert.equal(completionMismatch.details.booking_comparison_completed, true);

  // Scenario 3: Booking Missing (BOOKING_REQUIRED) - 0 completed checks
  const bookingMissing = compareRegistrationWithBooking("WB06AB1234", null, false);
  const completion0 = calculateVerificationCompletion(
    bookingMissing,
    registryUnavailable,
    driverUnavailable,
  );
  assert.equal(completion0.completed_count, 0);
  assert.equal(completion0.summary_text, "0/3 checks completed");
  assert.equal(completion0.percentage, 0);
  const dashOffset0 = Math.round(
    314 * (1 - completion0.completed_count / completion0.total_checks),
  );
  assert.equal(dashOffset0, 314);

  // Scenario 4: All 3 Verified
  const mockRegistryVerified = {
    status: "VERIFIED" as const,
    message: "Verified: Motor Car (West Bengal)",
    source: "VAHAN Registry",
    check_time: new Date().toISOString(),
    details: {},
  };
  const mockDriverVerified = {
    status: "VERIFIED" as const,
    message: "Driver Aadhaar verified",
    source: "DigiLocker",
  };
  const completion3 = calculateVerificationCompletion(
    bookingMatch,
    mockRegistryVerified,
    mockDriverVerified,
  );
  assert.equal(completion3.completed_count, 3);
  assert.equal(completion3.summary_text, "3/3 checks completed");
  assert.equal(completion3.percentage, 100);
  const dashOffset3 = Math.round(
    314 * (1 - completion3.completed_count / completion3.total_checks),
  );
  assert.equal(dashOffset3, 0);
});

test("Location Sourcing - Distinguishes Journey Pickup, Saved Profile Address, and Device GPS", () => {
  function resolveLocationDetails(
    activeJourney: any,
    dbUser: any,
    deviceCoords: { lat: number; lng: number } | null,
  ) {
    const journeyPickup = activeJourney?.from_name || null;
    const journeyCoords =
      activeJourney?.start_lat != null && activeJourney?.start_lng != null
        ? { lat: activeJourney.start_lat, lng: activeJourney.start_lng }
        : null;

    const profileAddress = dbUser?.address_location || dbUser?.address_city || null;
    const profileCoords =
      dbUser?.lat != null && dbUser?.lng != null ? { lat: dbUser.lat, lng: dbUser.lng } : null;

    if (journeyPickup || journeyCoords) {
      return {
        label: "Journey Pickup",
        name: journeyPickup || "Journey Pickup Point",
        coords: journeyCoords,
      };
    }
    if (profileAddress || profileCoords) {
      return {
        label: "Saved Profile Address",
        name: profileAddress,
        coords: profileCoords,
      };
    }
    if (deviceCoords) {
      return {
        label: "Current Device Location",
        name: `${deviceCoords.lat.toFixed(4)}° N, ${deviceCoords.lng.toFixed(4)}° E`,
        coords: deviceCoords,
      };
    }
    return {
      label: "Location unavailable",
      name: "Location unavailable",
      coords: null,
    };
  }

  // 1. Active journey takes top precedence as Journey Pickup
  const res1 = resolveLocationDetails(
    { from_name: "Howrah Railway Station", start_lat: 22.583, start_lng: 88.342 },
    { address_location: "Park Street, Kolkata", lat: 22.55, lng: 88.35 },
    { lat: 22.56, lng: 88.36 },
  );
  assert.equal(res1.label, "Journey Pickup");
  assert.equal(res1.name, "Howrah Railway Station");
  assert.equal(res1.coords?.lat, 22.583);

  // 2. Saved profile address when journey absent
  const res2 = resolveLocationDetails(
    null,
    { address_location: "Salt Lake Sector V, Kolkata", lat: 22.57, lng: 88.43 },
    { lat: 22.56, lng: 88.36 },
  );
  assert.equal(res2.label, "Saved Profile Address");
  assert.equal(res2.name, "Salt Lake Sector V, Kolkata");

  // 3. Current device location when neither journey nor profile address exists
  const res3 = resolveLocationDetails(null, {}, { lat: 22.5697, lng: 88.3697 });
  assert.equal(res3.label, "Current Device Location");
  assert.equal(res3.name, "22.5697° N, 88.3697° E");

  // 4. Location unavailable when no sources exist
  const res4 = resolveLocationDetails(null, {}, null);
  assert.equal(res4.label, "Location unavailable");
  assert.equal(res4.name, "Location unavailable");
  assert.equal(res4.coords, null);
});
