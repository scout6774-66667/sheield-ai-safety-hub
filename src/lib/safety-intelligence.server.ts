import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { verifyJWT } from "./auth.server";

const COOKIE_NAME = "sheield_session";
const KOLKATA = { lat: 22.5726, lng: 88.3639 };

function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const radians = (value: number) => (value * Math.PI) / 180;
  const dLat = radians(bLat - aLat);
  const dLng = radians(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(aLat)) *
      Math.cos(radians(bLat)) *
      Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

const locationSchema = (value: unknown) => {
  if (!value || typeof value !== "object") return KOLKATA;
  const input = value as { lat?: unknown; lng?: unknown };
  const lat = Number(input.lat);
  const lng = Number(input.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return KOLKATA;
  }
  return { lat, lng };
};

export const getSafetyIntelligenceData = createServerFn({ method: "GET" })
  .validator((input: unknown) => {
    const data = input && typeof input === "object" ? input as Record<string, unknown> : {};
    return {
      lat: data.lat === undefined ? KOLKATA.lat : Number(data.lat),
      lng: data.lng === undefined ? KOLKATA.lng : Number(data.lng),
      radiusKm: data.radiusKm === undefined ? 5 : Number(data.radiusKm),
    };
  })
  .handler(async ({ data }) => {
    const token = getCookie(COOKIE_NAME);
    if (!token) throw new Error("Unauthorized");
    const payload = await verifyJWT(token);
    if (!payload?.userId) throw new Error("Unauthorized");

    const location = locationSchema({ lat: data.lat, lng: data.lng });
    const radiusKm = Number.isFinite(data.radiusKm) ? Math.min(10, Math.max(0.5, data.radiusKm)) : 5;
    const { db } = await import("./db");

    const sourceReports = await db.communityReport.findMany({
      where: { status: { in: ["VERIFIED", "UNDER_REVIEW"] } },
      orderBy: { created_at: "desc" },
      take: 100,
      select: {
        id: true,
        title: true,
        category: true,
        description: true,
        location_name: true,
        latitude: true,
        longitude: true,
        status: true,
        severity: true,
        created_at: true,
      },
    });

    // These exact titles are seeded by the legacy demo workflow in community.server.ts.
    // Exclude them from Safety Intelligence so demo fixtures are not presented as real incidents.
    const legacyDemoTitles = new Set([
      "Street Lighting Outage",
      "Suspicious Loitering Group",
      "Pedestrian Sidewalk Blocked",
      "Auto-Rickshaw Stand Disruption",
      "24/7 Women Police Safety Booth",
    ]);
    const reports = sourceReports
      .filter((report) => !legacyDemoTitles.has(report.title))
      .filter((report) => Number.isFinite(report.latitude) && Number.isFinite(report.longitude))
      .map((report) => ({
        ...report,
        distanceKm: distanceKm(location.lat, location.lng, report.latitude!, report.longitude!),
      }))
      .filter((report) => report.distanceKm <= radiusKm)
      .map((report) => ({
        id: report.id,
        title: report.title,
        category: report.category,
        description: report.description,
        location: report.location_name || "Location not provided",
        latitude: report.latitude,
        longitude: report.longitude,
        status: report.status,
        severity: report.severity,
        distanceKm: Math.round(report.distanceKm * 10) / 10,
        createdAt: report.created_at.toISOString(),
      }));

    let weather: {
      status: "available" | "unavailable";
      temperatureC: number | null;
      description: string | null;
      rainProbability: number | null;
      visibilityMeters: number | null;
      observedAt: string | null;
      fetchedAt: string | null;
      source: string | null;
    } = {
      status: "unavailable",
      temperatureC: null,
      description: null,
      rainProbability: null,
      visibilityMeters: null,
      observedAt: null,
      fetchedAt: null,
      source: null,
    };

    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (apiKey) {
      try {
        const url = new URL("https://api.openweathermap.org/data/2.5/weather");
        url.searchParams.set("lat", String(location.lat));
        url.searchParams.set("lon", String(location.lng));
        url.searchParams.set("appid", apiKey);
        url.searchParams.set("units", "metric");
        const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
        if (response.ok) {
          const payload = await response.json();
          weather = {
            status: "available",
            temperatureC: Number.isFinite(payload.main?.temp) ? payload.main.temp : null,
            description: typeof payload.weather?.[0]?.description === "string" ? payload.weather[0].description : null,
            rainProbability: null,
            visibilityMeters: Number.isFinite(payload.visibility) ? payload.visibility : null,
            observedAt: Number.isFinite(payload.dt) ? new Date(payload.dt * 1000).toISOString() : null,
            fetchedAt: new Date().toISOString(),
            source: "OpenWeather current conditions",
          };
        }
      } catch {
        // Weather is optional: return an explicit unavailable state rather than fake data.
      }
    }

    const activeHazards = reports.filter((report) => report.status === "VERIFIED" && ["HIGH", "CRITICAL"].includes(report.severity)).length;
    const insights = [];
    if (reports.length) {
      insights.push({
        id: "community-reports",
        title: `${reports.length} community report(s) within ${radiusKm} km`,
        description: "Includes verified reports and observations under review; check each report's status before relying on it.",
        category: "community",
        severity: activeHazards > 0 ? "warning" : "info",
        source: "Community report database",
        observedAt: reports[0]?.createdAt ?? null,
      });
    }
    if (weather.status === "available" && weather.description) {
      insights.push({
        id: "weather-conditions",
        title: `Current weather: ${weather.description}`,
        description: weather.visibilityMeters === null
          ? "Current conditions were retrieved from the configured weather provider. Visibility was not supplied."
          : `Reported visibility: ${(weather.visibilityMeters / 1000).toFixed(1)} km.`,
        category: "weather",
        severity: /thunderstorm|heavy rain|extreme/i.test(weather.description) ? "warning" : "info",
        source: weather.source!,
        observedAt: weather.observedAt,
      });
    }

    return {
      location,
      radiusKm,
      assessment: {
        score: null,
        status: "insufficient_data",
        explanation: "A defensible area score requires the project's historical crime dataset and a documented, validated scoring pipeline. Community reports alone are not enough to calculate a reliable safety score.",
        calculatedAt: new Date().toISOString(),
        methodologyVersion: "not-configured",
      },
      insights,
      reports,
      weather,
      dataQuality: {
        status: weather.status === "available" || reports.length > 0 ? "partial" : "unavailable",
        missingSources: [
          "Historical crime dataset / validated geographic baseline",
          "Live traffic provider",
          "Verified lighting and infrastructure dataset",
          ...(weather.status === "unavailable" ? ["Configured current-weather provider"] : []),
        ],
        limitations: [
          "Community reports are observations, not proof of risk or safety.",
          "No live traffic source is configured by this service.",
          "The default location is Kolkata city centre; it is not the user's GPS location.",
        ],
      },
    };
  });
