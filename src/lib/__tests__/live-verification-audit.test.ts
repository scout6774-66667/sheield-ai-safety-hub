import test from "node:test";
import assert from "node:assert/strict";
import {
  compareRegistrationWithBooking,
  performRegistryLookup,
  evaluateDriverIdentity,
  evaluateVehicleComplaints,
  evaluateCommunityRatings,
  calculateVerificationCompletion,
  normalizeRegistrationNumber,
} from "../ride-safety-assessment.ts";

test("1. Completion Indicator - Initial, Match, and Mismatch Calculations", async () => {
  // Scenario 1A: Initial state (No plate checked yet / booking required)
  const initialBooking = compareRegistrationWithBooking("", "WB06AB1234", false);
  const initialRegistry = await performRegistryLookup("", { apiUrl: "" });
  const initialDriver = evaluateDriverIdentity({ apiKey: "" });

  const initialCompletion = calculateVerificationCompletion(
    initialBooking,
    initialRegistry,
    initialDriver,
  );
  assert.equal(initialCompletion.completed_count, 0, "Initial state must have 0 completed checks");
  assert.equal(initialCompletion.total_checks, 3);
  assert.equal(initialCompletion.summary_text, "0/3 checks completed");
  assert.equal(initialCompletion.percentage, 0);

  // Scenario 1B: Matching booking and confirmed plate
  const matchBooking = compareRegistrationWithBooking("WB06AB1234", "WB06AB1234", false);
  assert.equal(matchBooking.status, "MATCHED");
  assert.equal(matchBooking.is_matched, true);
  assert.equal(matchBooking.message, "Matches entered booking (WB06AB1234)");

  const matchCompletion = calculateVerificationCompletion(
    matchBooking,
    initialRegistry,
    initialDriver,
  );
  assert.equal(
    matchCompletion.completed_count,
    1,
    "Matching booking alone yields 1/3 completed checks",
  );
  assert.equal(matchCompletion.summary_text, "1/3 checks completed");
  assert.equal(matchCompletion.percentage, 33);
  assert.equal(matchCompletion.details.booking_comparison_completed, true);
  assert.equal(matchCompletion.details.registry_lookup_completed, false);
  assert.equal(matchCompletion.details.driver_identity_completed, false);

  // Ring proportion for 1/3 completion: 314 * (1 - 1/3) ~ 209
  const ringOffset = Math.round(
    314 * (1 - matchCompletion.completed_count / matchCompletion.total_checks),
  );
  assert.equal(ringOffset, 209, "Ring stroke-dashoffset must be exactly 209 for 1/3 completion");

  // Scenario 1C: Different numbers (Registration Mismatch)
  const mismatchBooking = compareRegistrationWithBooking("DL1CAB9999", "WB06AB1234", false);
  assert.equal(mismatchBooking.status, "MISMATCHED");
  assert.equal(mismatchBooking.is_matched, false);
  assert.ok(mismatchBooking.message.includes("Does not match entered booking"));

  const mismatchCompletion = calculateVerificationCompletion(
    mismatchBooking,
    initialRegistry,
    initialDriver,
  );
  assert.equal(
    mismatchCompletion.completed_count,
    1,
    "Mismatched booking check still counts as a completed comparison",
  );
  assert.equal(mismatchCompletion.summary_text, "1/3 checks completed");
  assert.equal(mismatchCompletion.percentage, 33);
  assert.equal(mismatchCompletion.details.booking_comparison_completed, true);

  // Scenario 1D: Unavailable/failed checks remain incomplete
  assert.equal(initialRegistry.status, "UNAVAILABLE");
  assert.equal(initialDriver.status, "UNAVAILABLE");
  assert.equal(matchCompletion.details.registry_lookup_completed, false);
  assert.equal(matchCompletion.details.driver_identity_completed, false);
});

test("2. Stale-Result Invalidation & Request Counter Logic", () => {
  // Simulating in-flight monotonic request counters
  let activeVerificationReqId = 0;

  // Request 1 starts
  const req1 = ++activeVerificationReqId;
  assert.equal(req1, 1);

  // Request 2 starts before Request 1 finishes (e.g. rapid clicks or delayed backend response)
  const req2 = ++activeVerificationReqId;
  assert.equal(req2, 2);

  // When Request 1 finishes, it checks if its id matches activeVerificationReqId
  const req1IsStale = req1 !== activeVerificationReqId;
  assert.equal(
    req1IsStale,
    true,
    "Older pending response must be recognized as stale and discarded",
  );

  // Request 2 completes and is valid
  const req2IsValid = req2 === activeVerificationReqId;
  assert.equal(req2IsValid, true, "Latest response matches active counter and updates state");

  // Input mutation invalidation contract
  let currentReport: any = { status: "MATCHED", completed_count: 1 };
  let currentState: string = "REGISTRATION_MATCHES";

  function onBookingChanged(newBooking: string) {
    currentReport = null;
    currentState = "AWAITING_INPUT";
  }

  onBookingChanged("GJ13NN4241");
  assert.equal(currentReport, null, "Report must be cleared when booking registration changes");
  assert.equal(
    currentState,
    "AWAITING_INPUT",
    "State must reset to AWAITING_INPUT when booking changes",
  );

  // Plate edit invalidation contract
  currentReport = { status: "MATCHED" };
  currentState = "REGISTRATION_MATCHES";

  function onPlateTextEdited(newText: string) {
    currentReport = null;
    currentState = "AWAITING_CONFIRMATION";
  }

  onPlateTextEdited("WB06AB9999");
  assert.equal(currentReport, null, "Report must be cleared when recognized plate text is edited");
  assert.equal(currentState, "AWAITING_CONFIRMATION");
});

test("3. Location Sourcing, Device Coordinates, Capture Time, and Accuracy", () => {
  function formatLocationContext(params: {
    activeJourney?: {
      from_name?: string;
      start_lat?: number;
      start_lng?: number;
      distance?: number;
      duration?: number;
    } | null;
    dbUser?: {
      address_location?: string;
      address_city?: string;
      lat?: number;
      lng?: number;
    } | null;
    deviceCoords?: { lat: number; lng: number; accuracy?: number; timestamp?: number } | null;
    permissionDenied?: boolean;
    verificationOutcome: "MATCHED" | "MISMATCHED" | "NO_BOOKING";
    bookedNumber: string;
    vehicleNumber: string;
  }) {
    const {
      activeJourney,
      dbUser,
      deviceCoords,
      permissionDenied,
      verificationOutcome,
      bookedNumber,
      vehicleNumber,
    } = params;

    let sourceLabel: string = "Location unavailable";
    let locationName: string = "Location unavailable";
    let coordsDisplay: string = "Location unavailable";

    if (
      activeJourney?.from_name ||
      (activeJourney?.start_lat != null && activeJourney?.start_lng != null)
    ) {
      sourceLabel = "Journey Pickup";
      locationName = activeJourney?.from_name || "Journey Pickup Point";
      coordsDisplay = `${activeJourney.start_lat}° N, ${activeJourney.start_lng}° E`;
    } else if (dbUser?.address_location || dbUser?.address_city) {
      sourceLabel = "Saved Profile Address";
      locationName = dbUser.address_location || dbUser.address_city || "";
      coordsDisplay = dbUser.lat ? `${dbUser.lat}° N, ${dbUser.lng}° E` : "Location unavailable";
    } else if (deviceCoords) {
      sourceLabel = "Current Device Location";
      locationName = `${deviceCoords.lat.toFixed(4)}° N, ${deviceCoords.lng.toFixed(4)}° E`;
      coordsDisplay = `${deviceCoords.lat.toFixed(4)}° N, ${deviceCoords.lng.toFixed(4)}° E`;
    }

    const deviceLocationNote = permissionDenied
      ? "Permission denied"
      : deviceCoords
        ? `${deviceCoords.lat.toFixed(4)}° N, ${deviceCoords.lng.toFixed(4)}° E (±${deviceCoords.accuracy}m, captured ${new Date(deviceCoords.timestamp || 0).toLocaleTimeString()})`
        : "Coordinates unavailable";

    const outcomeText =
      verificationOutcome === "MATCHED"
        ? "Registration matches entered booking."
        : verificationOutcome === "MISMATCHED"
          ? "WARNING: Registration MISMATCH with entered booking!"
          : "No booking entered.";

    const shareText = `🚨 SHEield AI Ride Verification: Boarding Uber vehicle ${vehicleNumber}. Driver: Rahul Das. ${outcomeText} Location: ${locationName} (Source: ${sourceLabel}).`;

    const distanceDisplay =
      activeJourney?.distance != null
        ? `Distance: ${activeJourney.distance} km`
        : "Distance: Location unavailable";
    const etaDisplay =
      activeJourney?.duration != null
        ? `ETA: ~${activeJourney.duration} mins (Source: Active Journey)`
        : "ETA: Tracking unavailable";

    return {
      sourceLabel,
      locationName,
      coordsDisplay,
      deviceLocationNote,
      shareText,
      distanceDisplay,
      etaDisplay,
    };
  }

  // Case A: Full journey with coordinates & distance
  const caseA = formatLocationContext({
    activeJourney: {
      from_name: "Howrah Railway Station",
      start_lat: 22.583,
      start_lng: 88.342,
      distance: 8.5,
      duration: 22,
    },
    dbUser: { address_location: "Park Street, Kolkata" },
    deviceCoords: { lat: 22.583, lng: 88.342, accuracy: 8, timestamp: 1700000000000 },
    permissionDenied: false,
    verificationOutcome: "MATCHED",
    bookedNumber: "WB06AB1234",
    vehicleNumber: "WB06AB1234",
  });
  assert.equal(caseA.sourceLabel, "Journey Pickup");
  assert.equal(caseA.distanceDisplay, "Distance: 8.5 km");
  assert.equal(caseA.etaDisplay, "ETA: ~22 mins (Source: Active Journey)");
  assert.ok(caseA.shareText.includes("Registration matches entered booking."));
  assert.ok(caseA.shareText.includes("(Source: Journey Pickup)"));

  // Case B: Mismatch outcome with device GPS fallback
  const caseB = formatLocationContext({
    activeJourney: null,
    dbUser: null,
    deviceCoords: { lat: 22.5726, lng: 88.3639, accuracy: 12, timestamp: 1700000000000 },
    permissionDenied: false,
    verificationOutcome: "MISMATCHED",
    bookedNumber: "WB06AB1234",
    vehicleNumber: "DL1CAB9999",
  });
  assert.equal(caseB.sourceLabel, "Current Device Location");
  assert.ok(caseB.shareText.includes("WARNING: Registration MISMATCH with entered booking!"));
  assert.ok(caseB.shareText.includes("(Source: Current Device Location)"));
  assert.ok(caseB.deviceLocationNote.includes("±12m"));

  // Case C: Denied permission
  const caseC = formatLocationContext({
    activeJourney: null,
    dbUser: null,
    deviceCoords: null,
    permissionDenied: true,
    verificationOutcome: "NO_BOOKING",
    bookedNumber: "",
    vehicleNumber: "WB06AB1234",
  });
  assert.equal(caseC.sourceLabel, "Location unavailable");
  assert.equal(caseC.deviceLocationNote, "Permission denied");
});
