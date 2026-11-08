import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateHaversineDistance,
  calculateCorridorDeviation,
  detectProlongedStop,
} from "../journey-guardian.server.ts";

test("calculateHaversineDistance computes accurate straight line distances", () => {
  // Kolkata Salt Lake (22.5855, 88.4214) to Howrah Station (22.5830, 88.3426) is approx 8.1 km
  const distance = calculateHaversineDistance(22.5855, 88.4214, 22.583, 88.3426);
  assert.ok(distance > 7.5 && distance < 9.0, `Expected distance ~8.1km, got ${distance}`);

  // Zero distance for same points
  const zeroDist = calculateHaversineDistance(22.5726, 88.3639, 22.5726, 88.3639);
  assert.equal(zeroDist, 0);
});

test("calculateCorridorDeviation detects off-route distance", () => {
  const startLat = 22.5;
  const startLng = 88.3;
  const destLat = 22.6;
  const destLng = 88.3; // Directly North corridor

  // Point on the corridor (22.5500, 88.3000)
  const onRouteDev = calculateCorridorDeviation(22.55, 88.3, startLat, startLng, destLat, destLng);
  assert.equal(onRouteDev, 0);

  // Point 0.05 degrees East (approx 5 km off corridor)
  const offRouteDev = calculateCorridorDeviation(
    22.55,
    88.35,
    startLat,
    startLng,
    destLat,
    destLng,
  );
  assert.ok(offRouteDev > 4.5 && offRouteDev < 6.0, `Expected ~5km deviation, got ${offRouteDev}`);
});

test("detectProlongedStop identifies stagnant location after threshold", () => {
  const prevLat = 22.5726;
  const prevLng = 88.3639;
  const lastPingTime = new Date(Date.now() - 15 * 60 * 1000); // 15 minutes ago

  // Almost identical coordinates (stagnant)
  const isStop = detectProlongedStop(
    prevLat,
    prevLng,
    lastPingTime,
    22.57261,
    88.36391,
    new Date(),
    10,
  );
  assert.equal(isStop, true);

  // Moved 1 km away
  const movedLat = 22.5826;
  const notStop = detectProlongedStop(
    prevLat,
    prevLng,
    lastPingTime,
    movedLat,
    prevLng,
    new Date(),
    10,
  );
  assert.equal(notStop, false);

  // Only 5 minutes ago (below threshold of 10)
  const recentPingTime = new Date(Date.now() - 5 * 60 * 1000);
  const tooRecent = detectProlongedStop(
    prevLat,
    prevLng,
    recentPingTime,
    prevLat,
    prevLng,
    new Date(),
    10,
  );
  assert.equal(tooRecent, false);
});
