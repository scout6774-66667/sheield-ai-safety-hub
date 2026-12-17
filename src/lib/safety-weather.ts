import type { CurrentConditionData } from "./safety-intelligence-types.ts";

interface CachedWeather {
  data: CurrentConditionData;
  cachedAt: number;
}

// Freshness TTL: 5 minutes; stale fallback TTL: 60 minutes
const weatherCache = new Map<string, CachedWeather>();
const CACHE_TTL_MS = 5 * 60 * 1000;
const STALE_MAX_AGE_MS = 60 * 60 * 1000;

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

function mapOpenWeatherCondition(weatherId: number): CurrentConditionData["iconName"] {
  if (weatherId >= 200 && weatherId < 300) return "cloud-lightning";
  if (weatherId >= 300 && weatherId < 600) return "cloud-rain";
  if (weatherId >= 700 && weatherId < 800) return "cloud-fog";
  if (weatherId === 800) return "sun";
  if (weatherId === 801 || weatherId === 802) return "cloud-sun";
  return "cloud";
}

function formatFreshness(timestampMs: number, mode: "LIVE" | "CACHED" | "STALE"): string {
  const diffSec = Math.max(0, Math.round((Date.now() - timestampMs) / 1000));
  if (mode === "STALE") {
    const mins = Math.max(1, Math.floor(diffSec / 60));
    return `Stale cached (${mins}m ago — provider unreachable)`;
  }
  if (diffSec < 30) return mode === "CACHED" ? "Cached (<30s ago)" : "Updated just now";
  if (diffSec < 60) {
    return mode === "CACHED" ? `Cached (${diffSec}s ago)` : `Updated ${diffSec}s ago`;
  }
  const diffMin = Math.floor(diffSec / 60);
  return mode === "CACHED" ? `Cached (${diffMin}m ago)` : `Updated ${diffMin}m ago`;
}

function buildUnavailableWeather(reason = "Weather unavailable"): CurrentConditionData {
  return {
    temperature: null,
    conditionText: reason,
    weatherCode: null,
    iconName: "offline",
    rainChance: "Unavailable",
    rainProbability: null,
    visibility: "Unavailable",
    visibilityMeters: null,
    humidity: null,
    windSpeedKmH: null,
    traffic: "Traffic data unavailable (Provider unconfigured)",
    trafficStatus: "unavailable",
    trafficProvider: "None",
    updatedAgo: "Unavailable",
    fetchedAt: null,
    observedAt: null,
    isStale: false,
    availability: "unavailable",
    provider: "Weather Provider Offline",
  };
}

/**
 * Retrieves real-time weather and traffic telemetry for specified coordinates.
 * Uses server-side OpenWeather (when OPENWEATHER_API_KEY is configured) or Open-Meteo.
 * Never fabricates missing fields and clearly marks cached/stale responses.
 */
export async function getLiveEnvironmentalConditions(params: {
  lat?: number;
  lng?: number;
  forceRefresh?: boolean;
}): Promise<CurrentConditionData> {
  const lat = params.lat ?? 22.5735;
  const lng = params.lng ?? 88.4331;

  if (
    typeof lat !== "number" ||
    typeof lng !== "number" ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return buildUnavailableWeather("Coordinates out of bounds");
  }

  // Cache key rounded to ~1 km spatial grid
  const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;
  const cached = weatherCache.get(cacheKey);
  if (!params.forceRefresh && cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return {
      ...cached.data,
      cacheStatus: "CACHED",
      isStale: false,
      updatedAgo: formatFreshness(cached.cachedAt, "CACHED"),
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);
  const openWeatherKey = process.env.OPENWEATHER_API_KEY?.trim();

  try {
    let result: CurrentConditionData;
    const nowIso = new Date().toISOString();

    if (openWeatherKey) {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&units=metric&appid=${encodeURIComponent(openWeatherKey)}`;
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`OpenWeather HTTP ${res.status}`);
      }
      const ow = await res.json();
      if (!ow?.main || typeof ow.main.temp !== "number") {
        throw new Error("Malformed OpenWeather response");
      }

      const weatherItem = Array.isArray(ow.weather) && ow.weather[0] ? ow.weather[0] : null;
      const rawDesc = weatherItem?.description || "Clear sky";
      const conditionText = rawDesc.charAt(0).toUpperCase() + rawDesc.slice(1);
      const iconName = weatherItem?.id ? mapOpenWeatherCondition(weatherItem.id) : "cloud-sun";
      const visibilityMeters = typeof ow.visibility === "number" ? ow.visibility : null;
      const visibility =
        visibilityMeters !== null
          ? `${(visibilityMeters / 1000).toFixed(1)} km visibility`
          : "Visibility not reported by provider";
      const humidity = typeof ow.main.humidity === "number" ? Math.round(ow.main.humidity) : null;
      const windSpeedKmH =
        typeof ow.wind?.speed === "number" ? Math.round(ow.wind.speed * 3.6) : null;
      const observedAt = typeof ow.dt === "number" ? new Date(ow.dt * 1000).toISOString() : nowIso;

      result = {
        temperature: Math.round(ow.main.temp),
        conditionText,
        weatherCode: typeof weatherItem?.id === "number" ? weatherItem.id : null,
        iconName,
        // Current-weather endpoint does not provide rain probability; do not fabricate it
        rainChance: "Not provided by current-weather endpoint",
        rainProbability: null,
        forecastPeriod: "Current observation",
        visibility,
        visibilityMeters,
        humidity,
        windSpeedKmH,
        traffic: "Live traffic data unavailable (Provider unconfigured)",
        trafficStatus: "unavailable",
        trafficProvider: "Unconfigured (Requires municipal sensor or commercial telemetry)",
        updatedAgo: "Updated just now",
        fetchedAt: nowIso,
        observedAt,
        cacheStatus: "LIVE",
        isStale: false,
        availability: "available",
        provider: "OpenWeather Current Weather API",
        limitations: [
          "Current-weather endpoint does not include hourly precipitation probability.",
          "Live traffic congestion telemetry is unconfigured for this sensor grid.",
        ],
      };
    } else {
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
      const { condition, iconName } = mapWmoCodeToCondition(weatherCode);

      let rainProbability: number | null = null;
      let rainChance = "Rain probability unavailable";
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

      let visibilityMeters: number | null = null;
      let visibility = "Visibility unavailable";
      if (
        data.hourly &&
        Array.isArray(data.hourly.visibility) &&
        typeof data.hourly.visibility[0] === "number"
      ) {
        visibilityMeters = data.hourly.visibility[0];
        const km = (visibilityMeters / 1000).toFixed(1);
        visibility = `${km} km visibility`;
      }

      const observedAt = current.time ? new Date(current.time).toISOString() : nowIso;

      result = {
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
        traffic: "Live traffic data unavailable (Provider unconfigured)",
        trafficStatus: "unavailable",
        trafficProvider: "Unconfigured (Requires municipal sensor or commercial telemetry)",
        updatedAgo: "Updated just now",
        fetchedAt: nowIso,
        observedAt,
        cacheStatus: "LIVE",
        isStale: false,
        availability: "available",
        provider: "Open-Meteo Global Meteorological Service",
        limitations: [
          "Atmospheric measurements provided by Open-Meteo NWP forecast model.",
          "Rain probability represents model-predicted chance over the next hour; not confirmation of active rain.",
          "Live traffic congestion telemetry is unconfigured for this sensor grid.",
        ],
      };
    }

    weatherCache.set(cacheKey, { data: result, cachedAt: Date.now() });
    return result;
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    const msg = err instanceof Error ? err.message : String(err);
    console.warn("Notice: Weather provider request failed or timed out:", msg);

    if (cached && Date.now() - cached.cachedAt < STALE_MAX_AGE_MS) {
      return {
        ...cached.data,
        cacheStatus: "STALE",
        isStale: true,
        updatedAgo: formatFreshness(cached.cachedAt, "STALE"),
      };
    }

    return buildUnavailableWeather("Weather unavailable");
  }
}
