import test from "node:test";
import assert from "node:assert/strict";
import { getLiveEnvironmentalConditions } from "../safety-weather.ts";

test("Centralized Weather - Rejects out-of-bounds or NaN coordinates honestly", async () => {
  const outOfBounds = await getLiveEnvironmentalConditions({ lat: 95, lng: 88 });
  assert.equal(outOfBounds.availability, "unavailable");
  assert.equal(outOfBounds.temperature, null);

  const nanCoords = await getLiveEnvironmentalConditions({ lat: Number.NaN, lng: 88 });
  assert.equal(nanCoords.availability, "unavailable");
  assert.equal(nanCoords.temperature, null);
});

test("Centralized Weather - Returns unavailable when provider fails with no prior cache", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => {
    throw new Error("Network unreachable");
  }) as typeof fetch;

  try {
    // Use unique coordinates not in cache
    const res = await getLiveEnvironmentalConditions({
      lat: 12.34,
      lng: 56.78,
      forceRefresh: true,
    });
    assert.equal(res.availability, "unavailable");
    assert.equal(res.temperature, null);
    assert.equal(res.conditionText, "Weather unavailable");
    assert.equal(res.isStale, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("Centralized Weather - Marks prior cached observation as STALE on subsequent provider failure", async () => {
  const originalFetch = globalThis.fetch;
  const lat = 23.45;
  const lng = 77.89;

  // 1. Successful live fetch
  globalThis.fetch = (async () =>
    new Response(
      JSON.stringify({
        current: {
          temperature_2m: 26.4,
          relative_humidity_2m: 62,
          weather_code: 0,
          wind_speed_10m: 9.2,
          time: "2026-12-17T14:30:00Z",
        },
        hourly: {
          precipitation_probability: [10],
          visibility: [10000],
        },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    )) as typeof fetch;

  try {
    const live = await getLiveEnvironmentalConditions({ lat, lng, forceRefresh: true });
    assert.equal(live.availability, "available");
    assert.equal(live.temperature, 26);
    assert.equal(live.conditionText, "Clear sky");
    assert.equal(live.cacheStatus, "LIVE");
    assert.equal(live.isStale, false);

    // 2. Subsequent failure must return STALE cached data (never "Updated just now")
    globalThis.fetch = (async () => {
      throw new Error("Timeout");
    }) as typeof fetch;

    const stale = await getLiveEnvironmentalConditions({ lat, lng, forceRefresh: true });
    assert.equal(stale.availability, "available");
    assert.equal(stale.temperature, 26);
    assert.equal(stale.cacheStatus, "STALE");
    assert.equal(stale.isStale, true);
    assert.ok(stale.updatedAgo.includes("Stale cached"));
    assert.equal(stale.updatedAgo.includes("Updated just now"), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
