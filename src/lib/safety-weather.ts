import type { CurrentConditionData, DataAvailability } from "./safety-intelligence-types.ts";

interface CachedWeather {
  data: CurrentConditionData;
  cachedAt: number;
}

// In-memory weather cache (TTL: 5 minutes per recommendation)
const weatherCache = new Map<string, CachedWeather>();
const CACHE_TTL_MS = 5 * 60 * 1000;

/**
 * Maps WMO (World Meteorological Organization) weather codes to human-readable descriptors
 * and corresponding UI icon types.
 */
export function mapWmoCodeToCondition(code: number): {
  condition: string;
  iconName: "sun" | "cloud-sun" | "cloud" | "cloud-rain" | "cloud-lightning" | "cloud-fog";
  fallbackRainChance: string;
  fallbackVisibility: string;
} {
  if (code === 0) {
    return {
      condition: "Clear sky",
      iconName: "sun",
      fallbackRainChance: "0% rain chance",
      fallbackVisibility: "Optimal (> 10 km)",
    };
  }
  if (code === 1) {
    return {
      condition: "Mainly clear",
      iconName: "sun",
      fallbackRainChance: "Low rain chance",
      fallbackVisibility: "Good visibility (> 9 km)",
    };
  }
  if (code === 2) {
    return {
      condition: "Partly cloudy",
      iconName: "cloud-sun",
      fallbackRainChance: "Low rain chance",
      fallbackVisibility: "Good visibility (> 8 km)",
    };
  }
  if (code === 3) {
    return {
      condition: "Overcast",
      iconName: "cloud",
      fallbackRainChance: "Moderate rain chance",
      fallbackVisibility: "Normal visibility (6-8 km)",
    };
  }
  if (code >= 45 && code <= 48) {
    return {
      condition: "Foggy / Mist",
      iconName: "cloud-fog",
      fallbackRainChance: "Low rain chance",
      fallbackVisibility: "Reduced visibility (< 2 km)",
    };
  }
  if (code >= 51 && code <= 57) {
    return {
      condition: "Light drizzle",
      iconName: "cloud-rain",
      fallbackRainChance: "Active drizzle",
      fallbackVisibility: "Moderate visibility (4-6 km)",
    };
  }
  if (code >= 61 && code <= 67) {
    return {
      condition: "Rain showers",
      iconName: "cloud-rain",
      fallbackRainChance: "Active rain showers",
      fallbackVisibility: "Caution on wet roads",
    };
  }
  if (code >= 80 && code <= 82) {
    return {
      condition: "Heavy rain",
      iconName: "cloud-rain",
      fallbackRainChance: "Heavy precipitation",
      fallbackVisibility: "Low visibility (< 3 km)",
    };
  }
  if (code >= 95 && code <= 99) {
    return {
      condition: "Thunderstorm alert",
      iconName: "cloud-lightning",
      fallbackRainChance: "Thunderstorm warning",
      fallbackVisibility: "Hazardous visibility",
    };
  }
  return {
    condition: "Moderate conditions",
    iconName: "cloud-sun",
    fallbackRainChance: "Variable rain",
    fallbackVisibility: "Normal visibility",
  };
}

/**
 * Formats a timestamp into a human-readable freshness label.
 */
function formatFreshness(timestampMs: number, isCached: boolean): string {
  const diffSec = Math.max(0, Math.round((Date.now() - timestampMs) / 1000));
  if (diffSec < 30) return isCached ? "Fetched just now (Cached)" : "Updated just now";
  if (diffSec < 60)
    return isCached ? `Fetched ${diffSec}s ago (Cached)` : `Updated ${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  return isCached ? `Fetched ${diffMin}m ago (Cached)` : `Updated ${diffMin}m ago`;
}

/**
 * Retrieves real-time weather and traffic telemetry for specified coordinates.
 * Validates provider responses and keeps traffic availability independently represented.
 */
export async function getLiveEnvironmentalConditions(params: {
  lat?: number;
  lng?: number;
}): Promise<CurrentConditionData> {
  const lat = params.lat ?? 22.5735;
  const lng = params.lng ?? 88.4331;

  // Validate coordinates
  if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return {
      temperature: null,
      conditionText: "Coordinates out of bounds",
      weatherCode: null,
      iconName: "offline",
      rainChance: "Unavailable",
      rainProbability: null,
      visibility: "Unavailable",
      visibilityMeters: null,
      traffic: "Traffic data unavailable",
      trafficStatus: "unavailable",
      trafficProvider: "None",
      updatedAgo: "Unavailable",
      fetchedAt: null,
      observedAt: null,
      availability: "unavailable",
      provider: "None",
    };
  }

  // Cache key rounded to ~1 km spatial grid
  const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return {
      ...cached.data,
      cacheStatus: "CACHED",
      updatedAgo: formatFreshness(cached.cachedAt, true),
    };
  }

  // Live fetch with 3500ms timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&hourly=precipitation_probability,visibility&forecast_days=1&timezone=auto`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`Weather provider HTTP ${res.status}`);
    }

    const data = await res.json();
    if (!data?.current) {
      throw new Error("Invalid weather response payload");
    }

    const current = data.current;
    const temp =
      typeof current.temperature_2m === "number" ? Math.round(current.temperature_2m) : null;
    const humidity =
      typeof current.relative_humidity_2m === "number"
        ? Math.round(current.relative_humidity_2m)
        : null;
    const windSpeedKmH =
      typeof current.wind_speed_10m === "number" ? Math.round(current.wind_speed_10m) : null;
    const weatherCode = typeof current.weather_code === "number" ? current.weather_code : 0;
    const { condition, iconName, fallbackRainChance, fallbackVisibility } =
      mapWmoCodeToCondition(weatherCode);

    // Parse supported rain probability if provider supplies it
    let rainProbability: number | null = null;
    let rainChance = fallbackRainChance;
    let forecastPeriod = "Observation period: Current window";
    if (
      data.hourly &&
      Array.isArray(data.hourly.precipitation_probability) &&
      typeof data.hourly.precipitation_probability[0] === "number"
    ) {
      rainProbability = data.hourly.precipitation_probability[0];
      rainChance = `${rainProbability}% rain probability (Next 1-hr forecast)`;
      forecastPeriod = "Forecast period: Next 1 hour";
    }

    // Parse supported atmospheric visibility if provider supplies it
    let visibilityMeters: number | null = null;
    let visibility = fallbackVisibility;
    if (
      data.hourly &&
      Array.isArray(data.hourly.visibility) &&
      typeof data.hourly.visibility[0] === "number"
    ) {
      visibilityMeters = data.hourly.visibility[0];
      const km = (visibilityMeters / 1000).toFixed(1);
      visibility = `${km} km visibility`;
    }

    const nowIso = new Date().toISOString();
    // Parse provider observation timestamp
    const observedAt = current.time ? new Date(current.time).toISOString() : nowIso;

    // Traffic Integration:
    // Live traffic congestion is independent from routing geometry.
    // If commercial traffic telemetry is unconfigured, display explicit unavailable status.
    const traffic = "Live traffic data unavailable (Provider unconfigured)";
    const trafficStatus: "available" | "unavailable" = "unavailable";
    const trafficProvider = "Unconfigured (Requires municipal sensor or commercial telemetry)";

    const result: CurrentConditionData = {
      temperature: temp,
      conditionText: condition,
      weatherCode,
      iconName,
      rainChance,
      rainProbability,
      forecastPeriod,
      visibility,
      visibilityMeters,
      humidity,
      windSpeedKmH,
      traffic,
      trafficStatus,
      trafficProvider,
      updatedAgo: "Updated just now",
      fetchedAt: nowIso,
      observedAt,
      cacheStatus: "LIVE",
      availability: "available",
      provider: "Open-Meteo Global Meteorological Service",
      limitations: [
        "Atmospheric measurements provided by Open-Meteo NWP forecast model.",
        "Rain probability represents model-predicted chance over the next hour; not confirmation of active rain.",
        "Live traffic congestion telemetry is unconfigured for this sensor grid.",
      ],
    };

    weatherCache.set(cacheKey, { data: result, cachedAt: Date.now() });
    return result;
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    const msg = err instanceof Error ? err.message : String(err);
    console.warn("Notice: Weather provider request failed or timed out:", msg);

    // Return explicit unavailable response per contract
    return {
      temperature: null,
      conditionText: "Weather data unavailable",
      weatherCode: null,
      iconName: "offline",
      rainChance: "Unavailable",
      rainProbability: null,
      visibility: "Unavailable",
      visibilityMeters: null,
      traffic: "Traffic data unavailable (Provider unconfigured)",
      trafficStatus: "unavailable",
      trafficProvider: "None",
      updatedAgo: "Offline",
      fetchedAt: null,
      observedAt: null,
      availability: "unavailable",
      provider: "Open-Meteo (Offline/Unavailable)",
    };
  }
}
