import type {
  GeocodedLocationCandidate,
  IncidentGeocodingStatus,
  LocationPrecision,
} from "./incident-extraction-types.ts";
import { INDIAN_STATES_AND_UTS } from "./safety-news-utils.ts";

// India Geographic Bounding Box (including islands and territorial bounds)
export const INDIA_BOUNDS = {
  minLat: 6.5,
  maxLat: 37.5,
  minLng: 68.0,
  maxLng: 97.5,
};

// Nominatim Rate Limiting: Minimum 1000ms delay between consecutive requests per OSM usage policy
let lastNominatimRequestTime = 0;
const NOMINATIM_MIN_INTERVAL_MS = 1050;

/**
 * Validates that latitude and longitude are valid numbers within India boundaries
 * and flags swapped coordinates (e.g. lat > 68 or lng < 37).
 */
export function validateIndiaCoordinates(
  lat: number,
  lng: number,
): { isValid: boolean; isSwapped: boolean; error?: string } {
  if (typeof lat !== "number" || typeof lng !== "number" || isNaN(lat) || isNaN(lng)) {
    return { isValid: false, isSwapped: false, error: "Coordinates must be valid numbers" };
  }

  // Detect swapped coordinates
  if (
    lat >= INDIA_BOUNDS.minLng &&
    lat <= INDIA_BOUNDS.maxLng &&
    lng >= INDIA_BOUNDS.minLat &&
    lng <= INDIA_BOUNDS.maxLat
  ) {
    return {
      isValid: false,
      isSwapped: true,
      error: `Detected swapped coordinates: latitude (${lat}) appears to be longitude, and longitude (${lng}) appears to be latitude.`,
    };
  }

  if (lat < INDIA_BOUNDS.minLat || lat > INDIA_BOUNDS.maxLat) {
    return {
      isValid: false,
      isSwapped: false,
      error: `Latitude ${lat.toFixed(4)} is outside India geographic bounds [${INDIA_BOUNDS.minLat}, ${INDIA_BOUNDS.maxLat}]`,
    };
  }

  if (lng < INDIA_BOUNDS.minLng || lng > INDIA_BOUNDS.maxLng) {
    return {
      isValid: false,
      isSwapped: false,
      error: `Longitude ${lng.toFixed(4)} is outside India geographic bounds [${INDIA_BOUNDS.minLng}, ${INDIA_BOUNDS.maxLng}]`,
    };
  }

  return { isValid: true, isSwapped: false };
}

/**
 * Computes a hash of the location fields to detect edits and mark geocoded coordinates STALE.
 */
export function computeLocationInputHash(parts: {
  locality?: string | null;
  city?: string | null;
  district?: string | null;
  state?: string | null;
  location_wording?: string | null;
}): string {
  const norm = [
    (parts.locality || "").trim().toLowerCase(),
    (parts.city || "").trim().toLowerCase(),
    (parts.district || "").trim().toLowerCase(),
    (parts.state || "").trim().toLowerCase(),
    (parts.location_wording || "").trim().toLowerCase(),
  ].join("|");

  let hash = 0;
  for (let i = 0; i < norm.length; i++) {
    hash = (hash << 5) - hash + norm.charCodeAt(i);
    hash |= 0;
  }
  return `loc_hash_${Math.abs(hash).toString(36)}`;
}

/**
 * Calculates straight-line distance in kilometers between two coordinates using Haversine formula.
 */
export function calculateHaversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export interface GeocodePlaceInput {
  locality?: string | null;
  city?: string | null;
  district?: string | null;
  state?: string | null;
  locationWording?: string | null;
  reviewedPrecision?: LocationPrecision;
}

export interface GeocodePlaceResult {
  status: IncidentGeocodingStatus;
  provider: string;
  normalizedQuery: string;
  matchedCandidate: GeocodedLocationCandidate | null;
  candidates: GeocodedLocationCandidate[];
  precision: LocationPrecision;
  failureReason?: string;
  uncertaintySource?: string;
}

export interface IncidentGeocoderService {
  isConfigured(): boolean;
  geocode(input: GeocodePlaceInput): Promise<GeocodePlaceResult>;
}

export class ServerIncidentGeocoder implements IncidentGeocoderService {
  private readonly providerName: string;
  private readonly apiKey?: string;
  private readonly customEndpoint?: string;

  constructor() {
    this.providerName = (process.env.GEOCODING_PROVIDER || "nominatim").toLowerCase();
    this.apiKey = process.env.GEOCODING_API_KEY || "";
    this.customEndpoint = process.env.GEOCODING_ENDPOINT || "";
  }

  isConfigured(): boolean {
    if (this.providerName === "nominatim") {
      return true;
    }
    // Commercial providers require an API key
    return Boolean(this.apiKey && this.apiKey.trim().length > 0);
  }

  /**
   * Constructs a minimal, privacy-compliant place query from reviewed fields only.
   * Never sends full articles, victim names, or private residential addresses.
   */
  constructQuery(input: GeocodePlaceInput): { query: string; queryParts: string[] } {
    const parts: string[] = [];

    const locality = (input.locality || "").trim();
    const city = (input.city || "").trim();
    const district = (input.district || "").trim();
    const state = (input.state || "").trim();

    if (locality) parts.push(locality);
    if (city && !parts.some((p) => p.toLowerCase() === city.toLowerCase())) {
      parts.push(city);
    }
    if (
      district &&
      !parts.some((p) => p.toLowerCase() === district.toLowerCase()) &&
      district !== city
    ) {
      parts.push(district);
    }
    if (state && !parts.some((p) => p.toLowerCase() === state.toLowerCase())) {
      parts.push(state);
    }

    // Always constrain to India
    parts.push("India");

    return {
      query: parts.join(", "),
      queryParts: parts,
    };
  }

  async geocode(input: GeocodePlaceInput): Promise<GeocodePlaceResult> {
    if (!this.isConfigured()) {
      return {
        status: "FAILED",
        provider: this.providerName,
        normalizedQuery: "",
        matchedCandidate: null,
        candidates: [],
        precision: "UNKNOWN",
        failureReason: `Geocoding provider '${this.providerName}' is selected but GEOCODING_API_KEY is not configured in .env.`,
      };
    }

    const { query, queryParts } = this.constructQuery(input);
    if (queryParts.length <= 1) {
      // Only "India" present without locality, city, district, or state
      return {
        status: "NOT_FOUND",
        provider: this.providerName,
        normalizedQuery: query,
        matchedCandidate: null,
        candidates: [],
        precision: "UNKNOWN",
        failureReason:
          "Insufficient geographic details: incident lacks locality, city, district, and state evidence.",
      };
    }

    try {
      if (this.providerName === "nominatim") {
        return await this.geocodeWithNominatim(query, input);
      } else {
        return await this.geocodeWithCustomProvider(query, input);
      }
    } catch (err: any) {
      return {
        status: "FAILED",
        provider: this.providerName,
        normalizedQuery: query,
        matchedCandidate: null,
        candidates: [],
        precision: "UNKNOWN",
        failureReason: `Geocoding request failed: ${err.message || String(err)}`,
      };
    }
  }

  /**
   * Queries OpenStreetMap Nominatim with strict rate limiting, country boundary,
   * address breakdown, and India bounding box checks.
   */
  private async geocodeWithNominatim(
    query: string,
    input: GeocodePlaceInput,
  ): Promise<GeocodePlaceResult> {
    // 1. Enforce rate limiting: minimum 1050ms interval per OSM policy
    const now = Date.now();
    const elapsed = now - lastNominatimRequestTime;
    if (elapsed < NOMINATIM_MIN_INTERVAL_MS) {
      const waitTime = NOMINATIM_MIN_INTERVAL_MS - elapsed;
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
    lastNominatimRequestTime = Date.now();

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const params = new URLSearchParams({
      q: query,
      format: "jsonv2",
      addressdetails: "1",
      limit: "5",
      countrycodes: "in",
    });

    const endpoint = this.customEndpoint || "https://nominatim.openstreetmap.org/search";
    const url = `${endpoint}?${params.toString()}`;

    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          "User-Agent": "SHEieldAI-SafetyIntelligence/2.0 (safety@sheield-ai.local)",
        },
      });

      clearTimeout(timeout);

      if (!res.ok) {
        if (res.status === 429) {
          return {
            status: "FAILED",
            provider: "nominatim",
            normalizedQuery: query,
            matchedCandidate: null,
            candidates: [],
            precision: "UNKNOWN",
            failureReason: "Nominatim rate limit reached (HTTP 429). Retry in a few moments.",
          };
        }
        return {
          status: "FAILED",
          provider: "nominatim",
          normalizedQuery: query,
          matchedCandidate: null,
          candidates: [],
          precision: "UNKNOWN",
          failureReason: `Geocoding HTTP error ${res.status}: ${res.statusText}`,
        };
      }

      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        // Fallback: Try with just [city, state, "India"] if locality was not found
        if (input.locality && (input.city || input.state)) {
          return await this.geocodeFallbackCity(input, query);
        }

        return {
          status: "NOT_FOUND",
          provider: "nominatim",
          normalizedQuery: query,
          matchedCandidate: null,
          candidates: [],
          precision: "UNKNOWN",
          failureReason: `No geographic coordinates found for query: "${query}"`,
        };
      }

      // Parse and validate all returned candidates
      const rawCandidates: GeocodedLocationCandidate[] = [];
      for (const item of data) {
        const lat = parseFloat(item.lat);
        const lng = parseFloat(item.lon);
        const coordCheck = validateIndiaCoordinates(lat, lng);
        if (!coordCheck.isValid) {
          continue;
        }

        const address = item.address || {};
        const candidateState = address.state || address.state_district || null;
        const candidateCity =
          address.city ||
          address.town ||
          address.village ||
          address.municipality ||
          address.county ||
          null;
        const candidateLocality =
          address.suburb || address.neighbourhood || address.residential || address.road || null;

        // Check state match if reviewed state is known
        const reviewedState = (input.state || "").trim().toLowerCase();
        let stateMatch = true;
        if (reviewedState && candidateState) {
          stateMatch =
            candidateState.toLowerCase().includes(reviewedState) ||
            reviewedState.includes(candidateState.toLowerCase());
        }

        // Check city match if reviewed city is known
        const reviewedCity = (input.city || "").trim().toLowerCase();
        let cityMatch = true;
        if (reviewedCity && candidateCity) {
          cityMatch =
            candidateCity.toLowerCase().includes(reviewedCity) ||
            reviewedCity.includes(candidateCity.toLowerCase());
        }

        // Parse bounding box [minLat, maxLat, minLng, maxLng] -> [minLat, minLng, maxLat, maxLng]
        let bbox: [number, number, number, number] | undefined = undefined;
        if (Array.isArray(item.boundingbox) && item.boundingbox.length === 4) {
          const minLat = parseFloat(item.boundingbox[0]);
          const maxLat = parseFloat(item.boundingbox[1]);
          const minLng = parseFloat(item.boundingbox[2]);
          const maxLng = parseFloat(item.boundingbox[3]);
          if (!isNaN(minLat) && !isNaN(maxLat) && !isNaN(minLng) && !isNaN(maxLng)) {
            bbox = [minLat, minLng, maxLat, maxLng];
          }
        }

        // Determine precision supported by candidate and reviewed evidence
        let precision: LocationPrecision = input.reviewedPrecision || "UNKNOWN";
        if (input.locality && candidateLocality) {
          precision = "LOCALITY";
        } else if (input.city && candidateCity) {
          precision = "CITY";
        } else if (input.district) {
          precision = "DISTRICT";
        } else if (input.state) {
          precision = "STATE";
        }

        rawCandidates.push({
          placeId: String(item.place_id || item.osm_id || `${lat},${lng}`),
          displayName: item.display_name,
          locality: candidateLocality,
          city: candidateCity,
          district: address.state_district || address.county || null,
          state: candidateState,
          country: address.country || "India",
          lat,
          lng,
          bbox,
          precision,
          confidenceScore: item.importance ? Math.min(1.0, parseFloat(item.importance)) : 0.6,
          source: "nominatim",
          rawType: item.type || item.category,
          stateMatch,
          cityMatch,
        });
      }

      if (rawCandidates.length === 0) {
        return {
          status: "NOT_FOUND",
          provider: "nominatim",
          normalizedQuery: query,
          matchedCandidate: null,
          candidates: [],
          precision: "UNKNOWN",
          failureReason: "Returned locations were outside India geographic boundaries.",
        };
      }

      // Prioritize candidates with matching state
      const matchingStateCandidates = input.state
        ? rawCandidates.filter((c) => c.stateMatch)
        : rawCandidates;

      if (matchingStateCandidates.length === 0) {
        // Disparate states returned for same locality name (e.g. Salt Lake / Indiranagar)
        return {
          status: "AMBIGUOUS",
          provider: "nominatim",
          normalizedQuery: query,
          matchedCandidate: null,
          candidates: rawCandidates,
          precision: "UNKNOWN",
          failureReason: `Candidates returned were located in other states (${rawCandidates
            .map((c) => c.state)
            .filter(Boolean)
            .join(
              ", ",
            )}), mismatching reviewed state '${input.state}'. Administrator selection required.`,
        };
      }

      // Check for geographic ambiguity among matching candidates
      if (matchingStateCandidates.length > 1) {
        // Check distance between top candidate and subsequent candidates
        const first = matchingStateCandidates[0];
        const isDisparate = matchingStateCandidates.slice(1).some((c) => {
          const dist = calculateHaversineDistanceKm(first.lat, first.lng, c.lat, c.lng);
          return dist > 20; // > 20 km apart in different cities/suburbs
        });

        if (isDisparate) {
          return {
            status: "AMBIGUOUS",
            provider: "nominatim",
            normalizedQuery: query,
            matchedCandidate: null,
            candidates: matchingStateCandidates,
            precision: first.precision,
            failureReason:
              "Multiple plausible locations found across different regions. Administrator confirmation required.",
          };
        }
      }

      // Single or tightly clustered candidate
      const selected = matchingStateCandidates[0];
      return {
        status: "MATCHED_PENDING_REVIEW",
        provider: "nominatim",
        normalizedQuery: query,
        matchedCandidate: selected,
        candidates: matchingStateCandidates,
        precision: selected.precision,
        uncertaintySource: selected.bbox ? "BOUNDING_BOX" : "CENTROID",
      };
    } catch (err: any) {
      clearTimeout(timeout);
      if (err.name === "AbortError") {
        return {
          status: "FAILED",
          provider: "nominatim",
          normalizedQuery: query,
          matchedCandidate: null,
          candidates: [],
          precision: "UNKNOWN",
          failureReason: "Geocoding request timed out after 6000ms. Please retry.",
        };
      }
      throw err;
    }
  }

  /**
   * Fallback to city/district level when specific locality query is not found.
   */
  private async geocodeFallbackCity(
    input: GeocodePlaceInput,
    originalQuery: string,
  ): Promise<GeocodePlaceResult> {
    const fallbackParts: string[] = [];
    if (input.city) fallbackParts.push(input.city);
    else if (input.district) fallbackParts.push(input.district);
    if (input.state) fallbackParts.push(input.state);
    fallbackParts.push("India");

    const fallbackQuery = fallbackParts.join(", ");
    const fallbackResult = await this.geocodeWithNominatim(fallbackQuery, {
      ...input,
      locality: null, // do not recurse indefinitely
      reviewedPrecision: "CITY",
    });

    if (fallbackResult.status === "MATCHED_PENDING_REVIEW" && fallbackResult.matchedCandidate) {
      fallbackResult.matchedCandidate.precision = "CITY";
      fallbackResult.precision = "CITY";
      fallbackResult.normalizedQuery = `${originalQuery} (Broadened to: ${fallbackQuery})`;
      fallbackResult.uncertaintySource = "CITY_CENTROID";
    }

    return fallbackResult;
  }

  /**
   * Custom / commercial geocoding provider (e.g. LocationIQ or private endpoint).
   */
  private async geocodeWithCustomProvider(
    query: string,
    input: GeocodePlaceInput,
  ): Promise<GeocodePlaceResult> {
    const endpoint = this.customEndpoint || "https://us1.locationiq.com/v1/search";
    const params = new URLSearchParams({
      key: this.apiKey || "",
      q: query,
      format: "json",
      countrycodes: "in",
      limit: "5",
    });

    const res = await fetch(`${endpoint}?${params.toString()}`);
    if (!res.ok) {
      return {
        status: "FAILED",
        provider: this.providerName,
        normalizedQuery: query,
        matchedCandidate: null,
        candidates: [],
        precision: "UNKNOWN",
        failureReason: `Provider HTTP error ${res.status}: ${res.statusText}`,
      };
    }

    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      return {
        status: "NOT_FOUND",
        provider: this.providerName,
        normalizedQuery: query,
        matchedCandidate: null,
        candidates: [],
        precision: "UNKNOWN",
        failureReason: `No coordinates found by ${this.providerName} for "${query}"`,
      };
    }

    const first = data[0];
    const lat = parseFloat(first.lat);
    const lng = parseFloat(first.lon);
    const check = validateIndiaCoordinates(lat, lng);
    if (!check.isValid) {
      return {
        status: "FAILED",
        provider: this.providerName,
        normalizedQuery: query,
        matchedCandidate: null,
        candidates: [],
        precision: "UNKNOWN",
        failureReason: check.error || "Coordinates outside India.",
      };
    }

    const candidate: GeocodedLocationCandidate = {
      placeId: String(first.place_id || `${lat},${lng}`),
      displayName: first.display_name,
      country: "India",
      lat,
      lng,
      precision: input.reviewedPrecision || "LOCALITY",
      source: this.providerName,
      stateMatch: true,
      cityMatch: true,
    };

    return {
      status: "MATCHED_PENDING_REVIEW",
      provider: this.providerName,
      normalizedQuery: query,
      matchedCandidate: candidate,
      candidates: [candidate],
      precision: candidate.precision,
      uncertaintySource: "POINT",
    };
  }
}

export const defaultIncidentGeocoder = new ServerIncidentGeocoder();
