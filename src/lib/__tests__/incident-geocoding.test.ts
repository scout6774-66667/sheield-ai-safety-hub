import test from "node:test";
import assert from "node:assert/strict";
import {
  validateIndiaCoordinates,
  computeLocationInputHash,
  calculateHaversineDistanceKm,
  ServerIncidentGeocoder,
} from "../incident-geocoder.service.ts";
import {
  executeGetAdminNewsIncidents,
  executeReviewNewsIncident,
  executeUpdateNewsIncident,
  executeConfirmIncidentLocation,
  executeRejectIncidentLocation,
  executeGetReportedIncidentsForMap,
} from "../news-incident-admin-impl.server.ts";
import { db } from "../db.ts";

const ADMIN_ID = "test-admin-uuid-1";
const REGULAR_USER_ID = "test-regular-user-uuid-2";

test("Geocoding - Coordinate validation, India bounds & swapped coordinate detection", () => {
  // Valid coordinates in Kolkata, India
  const validCheck = validateIndiaCoordinates(22.5726, 88.3639);
  assert.equal(validCheck.isValid, true);
  assert.equal(validCheck.isSwapped, false);

  // Valid coordinates in Bengaluru, India
  const bglrCheck = validateIndiaCoordinates(12.9716, 77.5946);
  assert.equal(bglrCheck.isValid, true);
  assert.equal(bglrCheck.isSwapped, false);

  // Swapped coordinates: Lat=88.36 (Longitude), Lng=22.57 (Latitude)
  const swappedCheck = validateIndiaCoordinates(88.3639, 22.5726);
  assert.equal(swappedCheck.isValid, false);
  assert.equal(swappedCheck.isSwapped, true);
  assert.match(swappedCheck.error || "", /swapped coordinates/i);

  // Coordinates outside India (London: 51.5074, -0.1278)
  const overseasCheck = validateIndiaCoordinates(51.5074, -0.1278);
  assert.equal(overseasCheck.isValid, false);
  assert.equal(overseasCheck.isSwapped, false);
  assert.match(overseasCheck.error || "", /outside India/i);

  // Non-numeric coordinates
  const nanCheck = validateIndiaCoordinates(NaN, 88.36);
  assert.equal(nanCheck.isValid, false);
});

test("Geocoding - Query construction sends only reviewed place evidence, never sensitive victim or article narrative", () => {
  const geocoder = new ServerIncidentGeocoder();

  const queryInfo = geocoder.constructQuery({
    locality: "Karunamoyee",
    city: "Kolkata",
    district: "North 24 Parganas",
    state: "West Bengal",
    locationWording: "near metro gate 2 behind bus terminal",
  });

  // Query must contain structured locality, city, state, India
  assert.match(queryInfo.query, /Karunamoyee/);
  assert.match(queryInfo.query, /Kolkata/);
  assert.match(queryInfo.query, /West Bengal/);
  assert.match(queryInfo.query, /India$/);

  // Query MUST NOT leak victim or unreviewed freeform details
  assert.equal(queryInfo.query.includes("victim"), false);
  assert.equal(queryInfo.query.includes("gate 2"), false);
  assert.equal(queryInfo.query.includes("assault"), false);
});

test("Geocoding - Location input hash detects changes and marks previous geocoding STALE", () => {
  const hash1 = computeLocationInputHash({
    locality: "Park Street",
    city: "Kolkata",
    state: "West Bengal",
  });

  const hash2 = computeLocationInputHash({
    locality: "Park Street",
    city: "Kolkata",
    state: "West Bengal",
  });

  // Identical fields yield identical hashes
  assert.equal(hash1, hash2);

  // Modifying locality yields a different hash
  const hash3 = computeLocationInputHash({
    locality: "Camac Street",
    city: "Kolkata",
    state: "West Bengal",
  });
  assert.notEqual(hash1, hash3);
});

test("Geocoding Governance - Editing incident location fields invalidates confirmed status to STALE", async () => {
  // Pre-populate test admin user in test store
  await db.user.create({
    data: {
      id: ADMIN_ID,
      email: "admin-geo-test@sheield.local",
      role: "ADMIN",
      full_name: "Admin Tester",
    },
  });

  // Create an approved, confirmed incident
  const incident = await db.newsIncident.create({
    data: {
      id: "test-incident-stale-eval",
      category: "HARASSMENT_STALKING",
      review_status: "APPROVED",
      geocoding_status: "CONFIRMED",
      summary: "Harassment reported near Sector 5 bus stop",
      locality: "Sector 5",
      city: "Kolkata",
      state: "West Bengal",
      location_precision: "LOCALITY",
      latitude: 22.5804,
      longitude: 88.4378,
      location_input_hash: computeLocationInputHash({
        locality: "Sector 5",
        city: "Kolkata",
        state: "West Bengal",
      }),
      primary_source_name: "The Times of India",
      primary_source_url:
        "https://timesofindia.indiatimes.com/city/kolkata/harassment-sector-five-investigation",
      article_published_at: new Date(),
    },
  });

  assert.equal(incident.geocoding_status, "CONFIRMED");

  // Admin updates location to a different locality ("Karunamoyee")
  const updated = await executeUpdateNewsIncident(ADMIN_ID, {
    incidentId: incident.id,
    locality: "Karunamoyee",
  });

  // Geocoding status must now be STALE, with clear failure reason documenting why it was invalidated
  assert.equal(updated.geocoding_status, "STALE");
  assert.match(updated.location_failure_reason || "", /corrected by administrator/i);

  // Map service MUST NOT return STALE incidents!
  const mapIncidents = await executeGetReportedIncidentsForMap({});
  const foundInMap = mapIncidents.some((m) => m.id === incident.id);
  assert.equal(foundInMap, false);
});

test("Geocoding Confirmation - Candidate confirmation validates precision and India coordinates", async () => {
  const incidentId = "test-incident-confirm-cand";
  await db.newsIncident.create({
    data: {
      id: incidentId,
      category: "SEXUAL_ASSAULT",
      review_status: "APPROVED",
      geocoding_status: "MATCHED_PENDING_REVIEW",
      summary: "Assault incident under investigation",
      locality: "Indiranagar",
      city: "Bengaluru",
      state: "Karnataka",
      location_precision: "LOCALITY",
      geocoding_candidates: [
        {
          placeId: "osm-place-101",
          displayName: "Indiranagar, Bengaluru, Karnataka, 560038, India",
          locality: "Indiranagar",
          city: "Bengaluru",
          state: "Karnataka",
          country: "India",
          lat: 12.9784,
          lng: 77.6408,
          precision: "LOCALITY",
          bbox: [12.96, 77.62, 12.99, 77.66],
          source: "nominatim",
          stateMatch: true,
          cityMatch: true,
        },
      ],
      primary_source_name: "Deccan Herald",
      primary_source_url:
        "https://deccanherald.com/city/bengaluru/assault-indiranagar-night-investigation",
      article_published_at: new Date(),
    },
  });

  // Confirm candidate #osm-place-101
  const confirmed = await executeConfirmIncidentLocation(ADMIN_ID, {
    incidentId,
    candidatePlaceId: "osm-place-101",
    notes: "Verified against police jurisdiction report",
  });

  assert.equal(confirmed.geocoding_status, "CONFIRMED");
  assert.equal(confirmed.latitude, 12.9784);
  assert.equal(confirmed.longitude, 77.6408);
  assert.equal(confirmed.location_precision, "LOCALITY");
  assert.equal(confirmed.location_confirmed_by_id, ADMIN_ID);
  assert.ok(confirmed.location_confirmed_at);

  // Now eligible on the map
  const mapItems = await executeGetReportedIncidentsForMap({});
  const matchedItem = mapItems.find((m) => m.id === incidentId);
  assert.ok(matchedItem);
  assert.equal(matchedItem.lat, 12.9784);
  assert.equal(matchedItem.lng, 77.6408);
  assert.equal(matchedItem.precision, "LOCALITY");
});

test("Geocoding Confirmation - Controlled manual coordinate entry requires reason and evidence", async () => {
  const incidentId = "test-incident-manual-entry";
  await db.newsIncident.create({
    data: {
      id: incidentId,
      category: "CYBER_HARASSMENT",
      review_status: "APPROVED",
      geocoding_status: "FAILED",
      summary: "Online stalking investigation complaint",
      locality: "Gariahat",
      city: "Kolkata",
      state: "West Bengal",
      location_precision: "LOCALITY",
      primary_source_name: "Ei Samay",
      primary_source_url: "https://eisamay.com/kolkata/gariahat-online-stalking-investigation",
      article_published_at: new Date(),
    },
  });

  // Attempting manual coordinates without reason must fail
  await assert.rejects(
    async () => {
      await executeConfirmIncidentLocation(ADMIN_ID, {
        incidentId,
        customCoordinates: {
          lat: 22.5195,
          lng: 88.3664,
          precision: "LOCALITY",
          reason: "", // Empty reason
          evidence: "Police station FIR at Gariahat PS",
        },
      });
    },
    { message: /detailed reason/i },
  );

  // Attempting manual coordinates with coordinates outside India must fail
  await assert.rejects(
    async () => {
      await executeConfirmIncidentLocation(ADMIN_ID, {
        incidentId,
        customCoordinates: {
          lat: 51.5074,
          lng: -0.1278,
          precision: "LOCALITY",
          reason: "Overseas coordinate mistake",
          evidence: "Some evidence",
        },
      });
    },
    { message: /outside India/i },
  );

  // Valid manual entry succeeds with provenance recorded
  const validManual = await executeConfirmIncidentLocation(ADMIN_ID, {
    incidentId,
    customCoordinates: {
      lat: 22.5195,
      lng: 88.3664,
      precision: "LOCALITY",
      reason: "Confirmed intersection coordinates near Gariahat Police Station",
      evidence: "FIR excerpt explicitly names Gariahat crossing junction",
    },
  });

  assert.equal(validManual.geocoding_status, "CONFIRMED");
  assert.equal(validManual.latitude, 22.5195);
  assert.equal(validManual.longitude, 88.3664);
  assert.equal(validManual.geocoding_provider, "MANUAL_ADMIN_CONFIRMATION");
  assert.match(validManual.location_correction_reason || "", /Confirmed intersection/);
});

test("Map Data Service - City-only records retain CITY precision and are excluded from street pins", async () => {
  const cityIncidentId = "test-incident-city-wide-advisory";
  await db.newsIncident.create({
    data: {
      id: cityIncidentId,
      category: "DOMESTIC_DOWRY",
      review_status: "APPROVED",
      geocoding_status: "CONFIRMED",
      summary: "District police initiate awareness program following domestic violence complaints",
      city: "Kolkata",
      state: "West Bengal",
      location_precision: "CITY", // Explicitly CITY, not street
      latitude: 22.5726,
      longitude: 88.3639,
      primary_source_name: "The Hindu",
      primary_source_url:
        "https://thehindu.com/news/national/kolkata-city-advisory-awareness-drive",
      article_published_at: new Date(),
    },
  });

  const mapItems = await executeGetReportedIncidentsForMap({});
  const cityItem = mapItems.find((m) => m.id === cityIncidentId);
  assert.ok(cityItem);

  // Precision must remain honest CITY
  assert.equal(cityItem.precision, "CITY");
  // Verification notice must clearly state it is a city-wide advisory centroid, NOT an exact scene
  assert.match(cityItem.verificationNotice, /city-wide advisory/i);
});

test("Map Data Service - Privacy protection: excludes reviewer internal notes and uncleaned sensitive excerpts", async () => {
  const privacyIncidentId = "test-incident-privacy-eval";
  await db.newsIncident.create({
    data: {
      id: privacyIncidentId,
      category: "HARASSMENT_STALKING",
      review_status: "APPROVED",
      geocoding_status: "CONFIRMED",
      summary: "Stalking complaint registered near university campus",
      locality: "Jadavpur",
      city: "Kolkata",
      state: "West Bengal",
      location_precision: "LOCALITY",
      latitude: 22.4988,
      longitude: 88.3712,
      review_notes:
        "PRIVATE_ADMIN_INTERNAL_NOTE: Victim is student at departmental lab. Do not contact.",
      location_excerpt: "Sensitive victim residence excerpt here.",
      primary_source_name: "Anandabazar Patrika",
      primary_source_url:
        "https://anandabazar.com/west-bengal/kolkata/jadavpur-privacy-evaluation-report",
      article_published_at: new Date(),
    },
  });

  const mapItems = await executeGetReportedIncidentsForMap({});
  const item = mapItems.find((m) => m.id === privacyIncidentId);
  assert.ok(item);

  // Ensure internal notes and sensitive excerpts are completely absent from public payload
  assert.equal((item as any).review_notes, undefined);
  assert.equal((item as any).location_excerpt, undefined);
  assert.equal((item as any).date_excerpt, undefined);
  assert.equal((item as any).category_excerpt, undefined);

  // Safe factual fields are present
  assert.equal(item.category, "HARASSMENT_STALKING");
  assert.equal(item.summary, "Stalking complaint registered near university campus");
  assert.equal(item.primarySourceName, "Anandabazar Patrika");
});

test("Map Data Service - Unknown incident occurrence dates are preserved as explicit nulls", async () => {
  const unknownDateId = "test-incident-unknown-date";
  await db.newsIncident.create({
    data: {
      id: unknownDateId,
      category: "OTHER",
      review_status: "APPROVED",
      geocoding_status: "CONFIRMED",
      summary: "Safety incident reported in public transport",
      locality: "Esplanade",
      city: "Kolkata",
      state: "West Bengal",
      location_precision: "LOCALITY",
      latitude: 22.5645,
      longitude: 88.3524,
      incident_date_start: null, // Unknown occurrence date!
      article_published_at: new Date("2026-11-07T08:00:00Z"),
      primary_source_name: "The Telegraph",
      primary_source_url: "https://telegraphindia.com/metro/esplanade-commuter-safety-report",
    },
  });

  const mapItems = await executeGetReportedIncidentsForMap({});
  const item = mapItems.find((m) => m.id === unknownDateId);
  assert.ok(item);

  // Incident occurrence date MUST be null, not substituted by publication date
  assert.equal(item.incidentDateStart, null);
  assert.equal(item.incidentDateEnd, null);
  assert.ok(item.articlePublishedAt);
  assert.match(item.articlePublishedAt, /2026-11-07/);
});

test("Geocoding Security - Non-admin user cannot confirm or reject location matches", async () => {
  // Create regular user with role "USER"
  await db.user.create({
    data: {
      id: REGULAR_USER_ID,
      email: "regular-user@sheield.local",
      role: "USER",
      full_name: "Regular Commuter",
    },
  });

  await assert.rejects(
    async () => {
      await executeConfirmIncidentLocation(REGULAR_USER_ID, {
        incidentId: "some-id",
        candidatePlaceId: "some-place",
      });
    },
    { message: /Forbidden: Requires ADMIN or GOVERNMENT privilege/i },
  );

  await assert.rejects(
    async () => {
      await executeRejectIncidentLocation(REGULAR_USER_ID, {
        incidentId: "some-id",
        reason: "Unauthorized attempt",
      });
    },
    { message: /Forbidden: Requires ADMIN or GOVERNMENT privilege/i },
  );
});
