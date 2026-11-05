import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_FACILITIES } from "../safe-zones.server.ts";
import { calculateHaversineDistance } from "../journey-guardian.server.ts";

test("DEFAULT_FACILITIES contains verified police stations and emergency clinics", () => {
  assert.ok(DEFAULT_FACILITIES.length >= 10, "Should have at least 10 seed safe facilities");
  
  const police = DEFAULT_FACILITIES.filter((f) => f.category === "POLICE_STATION");
  const hospitals = DEFAULT_FACILITIES.filter((f) => f.category === "HOSPITAL");
  const shelters = DEFAULT_FACILITIES.filter((f) => f.category === "WOMENS_SHELTER");

  assert.ok(police.length >= 2, "Must include police stations");
  assert.ok(hospitals.length >= 2, "Must include hospitals");
  assert.ok(shelters.length >= 2, "Must include women's shelters");
});

test("Safe facilities sort correctly by distance from user coordinate", () => {
  const userLat = 22.5855;
  const userLng = 88.4214; // Salt Lake Sector II

  const facilitiesWithDist = DEFAULT_FACILITIES.map((f) => ({
    ...f,
    dist: calculateHaversineDistance(userLat, userLng, f.latitude, f.longitude),
  })).sort((a, b) => a.dist - b.dist);

  // Closest facility should be Bidhannagar East PS (same coordinate 22.5855, 88.4214 -> 0 km)
  assert.equal(facilitiesWithDist[0].name, "Bidhannagar East Police Station (Salt Lake)");
  assert.equal(facilitiesWithDist[0].dist, 0);

  // Farthest facility should have positive distance (> 5 km)
  assert.ok(facilitiesWithDist[facilitiesWithDist.length - 1].dist > 5);
});

