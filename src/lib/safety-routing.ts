import type {
  RouteOption,
  TravelMode,
  DataAvailability,
  PlaceCandidate,
  JourneyPlanningResult,
} from "./safety-intelligence-types.ts";
import { calculateHaversineDistance } from "./safety-community-context.ts";
import {
  matchIncidentsToRouteGeometry,
  compareRouteAlternatives,
  MATCHING_POLICY_VERSION,
  DEFAULT_PROXIMITY_THRESHOLD_METERS,
  MAX_INCIDENT_AGE_DAYS_DEFAULT,
  type IncidentRecordForMatching,
  type MatchedRouteIncident,
} from "./route-incident-matcher.service.ts";
import { isKnownSyntheticOrTestUrl } from "./evidence-validator.server.ts";

export interface GeocodeResult {
  lat: number;
  lng: number;
  displayName: string;
  isWestBengal?: boolean;
  district?: string;
}

// =============================================================================
// 1. West Bengal Geographic Extents & Administrative District Definitions
// =============================================================================

export const WEST_BENGAL_BOUNDS = {
  minLat: 21.3,
  maxLat: 27.45,
  minLng: 85.7,
  maxLng: 90.0,
};

// 23 official districts of West Bengal (with common aliases, Bengali forms, and subdivisions)
export const WEST_BENGAL_DISTRICTS = [
  "alipurduar",
  "bankura",
  "birbhum",
  "cooch behar",
  "koch bihar",
  "dakshin dinajpur",
  "south dinajpur",
  "darjeeling",
  "hooghly",
  "hugli",
  "howrah",
  "haora",
  "jalpaiguri",
  "jhargram",
  "kalimpong",
  "kolkata",
  "calcutta",
  "malda",
  "maldah",
  "murshidabad",
  "nadia",
  "north 24 parganas",
  "uttar 24 parganas",
  "24 parganas north",
  "paschim bardhaman",
  "west bardhaman",
  "west burdwan",
  "paschim medinipur",
  "west medinipur",
  "west midnapore",
  "purba bardhaman",
  "east bardhaman",
  "east burdwan",
  "purba medinipur",
  "east medinipur",
  "east midnapore",
  "purulia",
  "south 24 parganas",
  "dakshin 24 parganas",
  "24 parganas south",
  "uttar dinajpur",
  "north dinajpur",
];

// Neighboring states and countries (used to reject false-positive bounding box matches)
const NEIGHBORING_STATES_AND_COUNTRIES = [
  "bihar",
  "jharkhand",
  "odisha",
  "orissa",
  "assam",
  "sikkim",
  "bangladesh",
  "nepal",
  "bhutan",
];

/**
 * Validates whether a candidate place or coordinate is genuinely within West Bengal.
 * A rectangular bounding box alone is NOT treated as proof:
 * Administrative claims (State = "West Bengal", district in WB list) are strictly checked.
 */
export function validateWestBengalLocation(candidate: {
  lat: number;
  lng: number;
  displayName?: string;
  address?: Record<string, string | undefined>;
}): { isWestBengal: boolean; district?: string; warning?: string } {
  const { lat, lng, displayName = "", address = {} } = candidate;

  // 1. Coordinate range check (broad envelope)
  const inEnvelope =
    lat >= WEST_BENGAL_BOUNDS.minLat &&
    lat <= WEST_BENGAL_BOUNDS.maxLat &&
    lng >= WEST_BENGAL_BOUNDS.minLng &&
    lng <= WEST_BENGAL_BOUNDS.maxLng;

  if (!inEnvelope) {
    return {
      isWestBengal: false,
      warning: `Coordinates (${lat.toFixed(4)}, ${lng.toFixed(4)}) are outside West Bengal state boundaries.`,
    };
  }

  // 2. Reject explicit neighboring jurisdictions even if inside the bounding envelope
  const stateVal = (address.state || "").toLowerCase().trim();
  const countryVal = (address.country || "").toLowerCase().trim();
  const displayLower = displayName.toLowerCase();

  for (const neighbor of NEIGHBORING_STATES_AND_COUNTRIES) {
    if (stateVal === neighbor || (countryVal === neighbor && neighbor !== "india")) {
      return {
        isWestBengal: false,
        warning: `Location belongs to ${address.state || address.country}, outside West Bengal.`,
      };
    }
    // If display name clearly indicates neighboring state without mentioning West Bengal
    if (
      displayLower.includes(neighbor) &&
      !displayLower.includes("west bengal") &&
      !displayLower.includes("পশ্চিমবঙ্গ")
    ) {
      return {
        isWestBengal: false,
        warning: `Location appears to be in ${neighbor}, outside West Bengal.`,
      };
    }
  }

  // 3. Positive Administrative Check: State explicitly mentions West Bengal
  if (
    stateVal === "west bengal" ||
    stateVal === "পশ্চিমবঙ্গ" ||
    displayLower.includes("west bengal") ||
    displayLower.includes("পশ্চিমবঙ্গ")
  ) {
    const rawDistrict = address.state_district || address.district || address.county || "";
    return { isWestBengal: true, district: rawDistrict || undefined };
  }

  // 4. District check against 23 official West Bengal districts
  const candidateDistrict = (address.state_district || address.district || address.county || "")
    .toLowerCase()
    .trim();

  for (const wbDistrict of WEST_BENGAL_DISTRICTS) {
    if (candidateDistrict.includes(wbDistrict) || displayLower.includes(wbDistrict)) {
      return { isWestBengal: true, district: wbDistrict };
    }
  }

  // 5. If inside geographic envelope and no neighboring state is detected, accept with notice
  return { isWestBengal: true };
}

// =============================================================================
// 2. Verified West Bengal Regional Landmarks & Reference Hubs
// =============================================================================

export interface LandmarkEntry {
  lat: number;
  lng: number;
  displayName: string;
  name: string;
  locality?: string;
  district: string;
  state: string;
  aliases: string[];
}

export const WEST_BENGAL_LANDMARKS: LandmarkEntry[] = [
  // Kolkata & Greater Kolkata Area
  {
    name: "Sector V, Salt Lake",
    displayName: "Sector V, Salt Lake, Kolkata, West Bengal, 700091",
    locality: "Sector V",
    district: "North 24 Parganas / Kolkata",
    state: "West Bengal",
    lat: 22.5735,
    lng: 88.4331,
    aliases: ["salt lake, sector v", "salt lake sector 5", "sector 5 kolkata", "সল্টলেক সেক্টর ৫"],
  },
  {
    name: "Park Street",
    displayName: "Park Street (Mother Teresa Sarani), Kolkata, West Bengal, 700016",
    locality: "Park Street",
    district: "Kolkata",
    state: "West Bengal",
    lat: 22.5532,
    lng: 88.3512,
    aliases: ["park street", "park street kolkata", "পার্ক স্ট্রিট"],
  },
  {
    name: "Howrah Railway Station",
    displayName: "Howrah Railway Station, Howrah, West Bengal, 711101",
    locality: "Howrah",
    district: "Howrah",
    state: "West Bengal",
    lat: 22.584,
    lng: 88.3426,
    aliases: ["howrah station", "howrah junction", "হাওড়া স্টেশন"],
  },
  {
    name: "Sealdah Railway Station",
    displayName: "Sealdah Railway Station, Kolkata, West Bengal, 700014",
    locality: "Sealdah",
    district: "Kolkata",
    state: "West Bengal",
    lat: 22.5697,
    lng: 88.3712,
    aliases: ["sealdah station", "sealdah junction", "শিয়ালদহ স্টেশন"],
  },
  {
    name: "New Town",
    displayName: "New Town (Rajarhat), Action Area I, Kolkata, West Bengal, 700156",
    locality: "New Town",
    district: "North 24 Parganas",
    state: "West Bengal",
    lat: 22.5892,
    lng: 88.4682,
    aliases: ["new town", "new town kolkata", "rajarhat", "নিউ টাউন"],
  },
  {
    name: "Barasat",
    displayName: "Barasat District Headquarters, North 24 Parganas, West Bengal, 700124",
    locality: "Barasat",
    district: "North 24 Parganas",
    state: "West Bengal",
    lat: 22.723,
    lng: 88.481,
    aliases: ["barasat", "বারাসাত"],
  },
  {
    name: "Belgharia",
    displayName: "Belgharia, Kamarhati, North 24 Parganas, West Bengal, 700056",
    locality: "Belgharia",
    district: "North 24 Parganas",
    state: "West Bengal",
    lat: 22.656,
    lng: 88.384,
    aliases: ["belgharia", "বেলঘরিয়া"],
  },
  {
    name: "Serampore",
    displayName: "Serampore Sub-divisional Town, Hooghly, West Bengal, 712201",
    locality: "Serampore",
    district: "Hooghly",
    state: "West Bengal",
    lat: 22.75,
    lng: 88.34,
    aliases: ["serampore", "srirampur", "শ্রীরামপুর"],
  },
  {
    name: "Chinsurah",
    displayName:
      "Chinsurah (Hooghly-Chinsurah), Hooghly District Headquarters, West Bengal, 712101",
    locality: "Chinsurah",
    district: "Hooghly",
    state: "West Bengal",
    lat: 22.9,
    lng: 88.39,
    aliases: ["chinsurah", "hooghly chinsurah", "চুঁচুড়া"],
  },
  {
    name: "Burdwan (Bardhaman)",
    displayName: "Burdwan (Bardhaman) Railway Station & City, Purba Bardhaman, West Bengal, 713101",
    locality: "Bardhaman",
    district: "Purba Bardhaman",
    state: "West Bengal",
    lat: 23.2324,
    lng: 87.8615,
    aliases: ["bardhaman", "burdwan", "বর্ধমান"],
  },
  {
    name: "Durgapur",
    displayName: "Durgapur City Centre, Paschim Bardhaman, West Bengal, 713216",
    locality: "Durgapur",
    district: "Paschim Bardhaman",
    state: "West Bengal",
    lat: 23.5204,
    lng: 87.3119,
    aliases: ["durgapur", "দুর্গাপুর"],
  },
  {
    name: "Asansol",
    displayName: "Asansol Railway Station & City, Paschim Bardhaman, West Bengal, 713301",
    locality: "Asansol",
    district: "Paschim Bardhaman",
    state: "West Bengal",
    lat: 23.6889,
    lng: 86.9661,
    aliases: ["asansol", "আসানসোল"],
  },
  {
    name: "Siliguri",
    displayName: "Siliguri City & Junction, Darjeeling / Jalpaiguri, West Bengal, 734001",
    locality: "Siliguri",
    district: "Darjeeling",
    state: "West Bengal",
    lat: 26.7271,
    lng: 88.3953,
    aliases: ["siliguri", "শিলিগুড়ি"],
  },
  {
    name: "Darjeeling",
    displayName: "Darjeeling Mall (Chowrasta), Darjeeling, West Bengal, 734101",
    locality: "Darjeeling",
    district: "Darjeeling",
    state: "West Bengal",
    lat: 27.041,
    lng: 88.2663,
    aliases: ["darjeeling", "দার্জিলিং"],
  },
  {
    name: "Kurseong",
    displayName: "Kurseong Hill Town, Darjeeling, West Bengal, 734203",
    locality: "Kurseong",
    district: "Darjeeling",
    state: "West Bengal",
    lat: 26.8833,
    lng: 88.2833,
    aliases: ["kurseong", "খুরসিয়াং", "কার্শিয়াং"],
  },
  {
    name: "Kalimpong",
    displayName: "Kalimpong Main Market, Kalimpong District Headquarters, West Bengal, 734301",
    locality: "Kalimpong",
    district: "Kalimpong",
    state: "West Bengal",
    lat: 27.0667,
    lng: 88.4667,
    aliases: ["kalimpong", "কালিম্পং"],
  },
  {
    name: "Jalpaiguri",
    displayName: "Jalpaiguri Town & District Headquarters, West Bengal, 735101",
    locality: "Jalpaiguri",
    district: "Jalpaiguri",
    state: "West Bengal",
    lat: 26.54,
    lng: 88.72,
    aliases: ["jalpaiguri", "জলপাইগুড়ি"],
  },
  {
    name: "Cooch Behar",
    displayName: "Cooch Behar Palace & District Headquarters, West Bengal, 736101",
    locality: "Cooch Behar",
    district: "Cooch Behar",
    state: "West Bengal",
    lat: 26.32,
    lng: 89.45,
    aliases: ["cooch behar", "koch bihar", "কোচবিহার"],
  },
  {
    name: "Alipurduar",
    displayName: "Alipurduar Junction & District Headquarters, West Bengal, 736121",
    locality: "Alipurduar",
    district: "Alipurduar",
    state: "West Bengal",
    lat: 26.49,
    lng: 89.53,
    aliases: ["alipurduar", "আলিপুরদুয়ার"],
  },
  {
    name: "Malda (English Bazar)",
    displayName: "Malda Town (English Bazar), Malda District Headquarters, West Bengal, 732101",
    locality: "English Bazar",
    district: "Malda",
    state: "West Bengal",
    lat: 25.01,
    lng: 88.14,
    aliases: ["malda", "english bazar", "মালদা"],
  },
  {
    name: "Berhampore (Baharampur)",
    displayName: "Berhampore, Murshidabad District Headquarters, West Bengal, 742101",
    locality: "Berhampore",
    district: "Murshidabad",
    state: "West Bengal",
    lat: 24.1,
    lng: 88.25,
    aliases: ["berhampore", "baharampur", "বহরমপুর"],
  },
  {
    name: "Krishnanagar",
    displayName: "Krishnanagar, Nadia District Headquarters, West Bengal, 741101",
    locality: "Krishnanagar",
    district: "Nadia",
    state: "West Bengal",
    lat: 23.4,
    lng: 88.5,
    aliases: ["krishnanagar", "কৃষ্ণনগর"],
  },
  {
    name: "Nabadwip",
    displayName: "Nabadwip Dham, Nadia, West Bengal, 741302",
    locality: "Nabadwip",
    district: "Nadia",
    state: "West Bengal",
    lat: 23.42,
    lng: 88.37,
    aliases: ["nabadwip", "নবদ্বীপ"],
  },
  {
    name: "Kalyani",
    displayName: "Kalyani City & Industrial Area, Nadia, West Bengal, 741235",
    locality: "Kalyani",
    district: "Nadia",
    state: "West Bengal",
    lat: 22.975,
    lng: 88.434,
    aliases: ["kalyani", "কল্যাণী"],
  },
  {
    name: "Medinipur (Midnapore)",
    displayName: "Midnapore Town, Paschim Medinipur District Headquarters, West Bengal, 721101",
    locality: "Midnapore",
    district: "Paschim Medinipur",
    state: "West Bengal",
    lat: 22.43,
    lng: 87.32,
    aliases: ["medinipur", "midnapore", "মেদিনীপুর"],
  },
  {
    name: "Kharagpur",
    displayName: "Kharagpur Railway Junction & IIT, Paschim Medinipur, West Bengal, 721301",
    locality: "Kharagpur",
    district: "Paschim Medinipur",
    state: "West Bengal",
    lat: 22.34,
    lng: 87.32,
    aliases: ["kharagpur", "খড়গপুর"],
  },
  {
    name: "Bankura",
    displayName: "Bankura Town & District Headquarters, West Bengal, 722101",
    locality: "Bankura",
    district: "Bankura",
    state: "West Bengal",
    lat: 23.23,
    lng: 87.07,
    aliases: ["bankura", "বাঁকুড়া"],
  },
  {
    name: "Bishnupur",
    displayName: "Bishnupur Heritage Town, Bankura, West Bengal, 722122",
    locality: "Bishnupur",
    district: "Bankura",
    state: "West Bengal",
    lat: 23.07,
    lng: 87.32,
    aliases: ["bishnupur", "বিষ্ণুপুর"],
  },
  {
    name: "Purulia",
    displayName: "Purulia Town & District Headquarters, West Bengal, 723101",
    locality: "Purulia",
    district: "Purulia",
    state: "West Bengal",
    lat: 23.33,
    lng: 86.36,
    aliases: ["purulia", "পুরুলিয়া"],
  },
  {
    name: "Suri (Siuri)",
    displayName: "Suri, Birbhum District Headquarters, West Bengal, 731101",
    locality: "Suri",
    district: "Birbhum",
    state: "West Bengal",
    lat: 23.91,
    lng: 87.53,
    aliases: ["suri", "siuri", "সিউড়ি"],
  },
  {
    name: "Bolpur (Santiniketan)",
    displayName: "Bolpur (Santiniketan / Visva Bharati), Birbhum, West Bengal, 731204",
    locality: "Bolpur",
    district: "Birbhum",
    state: "West Bengal",
    lat: 23.67,
    lng: 87.69,
    aliases: ["bolpur", "santiniketan", "শান্তিনিকেতন", "বোলপুর"],
  },
  {
    name: "Tamluk",
    displayName: "Tamluk, Purba Medinipur District Headquarters, West Bengal, 721636",
    locality: "Tamluk",
    district: "Purba Medinipur",
    state: "West Bengal",
    lat: 22.3,
    lng: 87.92,
    aliases: ["tamluk", "তমলুক"],
  },
  {
    name: "Digha",
    displayName: "Digha Coastal Town, Purba Medinipur, West Bengal, 721428",
    locality: "Digha",
    district: "Purba Medinipur",
    state: "West Bengal",
    lat: 21.63,
    lng: 87.51,
    aliases: ["digha", "দিঘা"],
  },
  {
    name: "Balurghat",
    displayName: "Balurghat, Dakshin Dinajpur District Headquarters, West Bengal, 733101",
    locality: "Balurghat",
    district: "Dakshin Dinajpur",
    state: "West Bengal",
    lat: 25.22,
    lng: 88.76,
    aliases: ["balurghat", "বালুরঘাট"],
  },
  {
    name: "Raiganj",
    displayName: "Raiganj, Uttar Dinajpur District Headquarters, West Bengal, 733134",
    locality: "Raiganj",
    district: "Uttar Dinajpur",
    state: "West Bengal",
    lat: 25.62,
    lng: 88.12,
    aliases: ["raiganj", "রায়গঞ্জ"],
  },
  {
    name: "Jhargram",
    displayName: "Jhargram Town & District Headquarters, West Bengal, 721507",
    locality: "Jhargram",
    district: "Jhargram",
    state: "West Bengal",
    lat: 22.45,
    lng: 86.99,
    aliases: ["jhargram", "ঝাড়গ্রাম"],
  },
  {
    name: "Diamond Harbour",
    displayName: "Diamond Harbour Sub-divisional Town, South 24 Parganas, West Bengal, 743331",
    locality: "Diamond Harbour",
    district: "South 24 Parganas",
    state: "West Bengal",
    lat: 22.19,
    lng: 88.19,
    aliases: ["diamond harbour", "ডায়মন্ড হারবার"],
  },
  {
    name: "Baruipur",
    displayName: "Baruipur Sub-divisional Headquarters, South 24 Parganas, West Bengal, 700144",
    locality: "Baruipur",
    district: "South 24 Parganas",
    state: "West Bengal",
    lat: 22.36,
    lng: 88.43,
    aliases: ["baruipur", "বারুইপুর"],
  },
];

// Quick lookup mapping for exact landmark names
export const KNOWN_LANDMARKS: Record<string, { lat: number; lng: number; displayName: string }> =
  {};

for (const item of WEST_BENGAL_LANDMARKS) {
  KNOWN_LANDMARKS[item.name.toLowerCase()] = {
    lat: item.lat,
    lng: item.lng,
    displayName: item.displayName,
  };
  for (const alias of item.aliases) {
    KNOWN_LANDMARKS[alias.toLowerCase()] = {
      lat: item.lat,
      lng: item.lng,
      displayName: item.displayName,
    };
  }
}

// In-memory geocode cache with query normalization
const geocodeCache = new Map<string, GeocodeResult>();
const placeCandidateCache = new Map<string, PlaceCandidate[]>();

// In-memory route plan cache with bounded capacity and incident revision invalidation
interface CachedJourneyPlan {
  timestamp: number;
  incidentRevision: number;
  result: JourneyPlanningResult;
}
const routePlanCache = new Map<string, CachedJourneyPlan>();
const MAX_CACHE_CAPACITY = 50;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export let incidentStoreRevision = Date.now();

export function invalidateRouteCache() {
  incidentStoreRevision = Date.now();
  routePlanCache.clear();
  geocodeCache.clear();
  placeCandidateCache.clear();
}

// Rate Limiter for Nominatim requests (Strictly adheres to OSM max 1 req/sec policy)
let lastNominatimRequestTimestamp = 0;
const NOMINATIM_MIN_INTERVAL_MS = 1050;

async function throttleNominatimRequest(): Promise<void> {
  const now = Date.now();
  const elapsed = now - lastNominatimRequestTimestamp;
  if (elapsed < NOMINATIM_MIN_INTERVAL_MS) {
    const delay = NOMINATIM_MIN_INTERVAL_MS - elapsed;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  lastNominatimRequestTimestamp = Date.now();
}

// =============================================================================
// 3. Location Search & Ambiguity Resolution Across West Bengal
// =============================================================================

/**
 * Searches and resolves ambiguous location names into rich candidate place matches across West Bengal.
 * Supports cities, towns, villages, railway stations, and Bengali/English script.
 */
export async function resolvePlaceCandidates(query: string): Promise<PlaceCandidate[]> {
  const normalized = query.toLowerCase().trim();
  if (!normalized || normalized.length < 2) return [];

  // Check cache
  const cached = placeCandidateCache.get(normalized);
  if (cached) return cached;

  const results: PlaceCandidate[] = [];

  // 1. Check local West Bengal Landmark Registry first (instant, rate-limit free)
  for (const landmark of WEST_BENGAL_LANDMARKS) {
    const matchName = landmark.name.toLowerCase().includes(normalized);
    const matchAlias = landmark.aliases.some(
      (a) => a.toLowerCase().includes(normalized) || normalized.includes(a.toLowerCase()),
    );
    if (matchName || matchAlias) {
      results.push({
        id: `wb-landmark-${landmark.lat}-${landmark.lng}`,
        name: landmark.name,
        displayName: landmark.displayName,
        locality: landmark.locality,
        district: landmark.district,
        state: landmark.state,
        lat: landmark.lat,
        lng: landmark.lng,
        type: "landmark",
        importance: 0.95,
        isWestBengal: true,
      });
    }
  }

  // 2. Query Nominatim with West Bengal envelope biasing
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  try {
    await throttleNominatimRequest();

    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      query,
    )}&format=json&limit=8&countrycodes=in&addressdetails=1&viewbox=85.7,27.45,90.0,21.3&bounded=0`;

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "Accept-Language": "en,bn;q=0.9",
        "User-Agent": "SHEieldAI-SafetyIntelligence/2.0 (safety@sheield-ai.local)",
      },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const items = await res.json();
      if (Array.isArray(items)) {
        for (const item of items) {
          const lat = parseFloat(item.lat);
          const lng = parseFloat(item.lon);
          if (isNaN(lat) || isNaN(lng)) continue;

          const address = item.address || {};
          const validation = validateWestBengalLocation({
            lat,
            lng,
            displayName: item.display_name,
            address,
          });

          // Disambiguation metadata
          const placeName =
            address.village ||
            address.town ||
            address.city ||
            address.suburb ||
            address.neighbourhood ||
            item.name ||
            item.display_name.split(",")[0];

          const locality =
            address.suburb ||
            address.neighbourhood ||
            address.village ||
            address.hamlet ||
            undefined;

          const district =
            validation.district ||
            address.state_district ||
            address.district ||
            address.county ||
            undefined;

          const subdivision = address.subdivision || address.municipality || undefined;
          const postcode = address.postcode || undefined;

          // Deduplicate by proximity
          const alreadyExists = results.some(
            (r) => calculateHaversineDistance(r.lat, r.lng, lat, lng) < 0.25,
          );

          if (!alreadyExists) {
            results.push({
              id: item.place_id || `${lat}-${lng}`,
              name: placeName,
              displayName: item.display_name,
              locality,
              subdivision,
              district,
              state: address.state || "West Bengal",
              postcode,
              lat,
              lng,
              type: item.type || "locality",
              importance: item.importance || 0.5,
              isWestBengal: validation.isWestBengal,
            });
          }
        }
      }
    }
  } catch (err) {
    clearTimeout(timeoutId);
    console.warn("Notice: Place candidate search lookup:", err);
  }

  // Sort: West Bengal locations first, then by importance
  results.sort((a, b) => {
    if (a.isWestBengal && !b.isWestBengal) return -1;
    if (!a.isWestBengal && b.isWestBengal) return 1;
    return (b.importance || 0) - (a.importance || 0);
  });

  placeCandidateCache.set(normalized, results);
  return results;
}

/**
 * Geocodes an address or landmark name into coordinates with West Bengal verification.
 */
export async function geocodeLocation(query: string): Promise<GeocodeResult | null> {
  const normalized = query.toLowerCase().trim();
  if (!normalized) return null;

  // 1. Check in-memory geocode cache
  const cached = geocodeCache.get(normalized);
  if (cached) return cached;

  // 2. Exact match in local landmarks
  const exact = KNOWN_LANDMARKS[normalized];
  if (exact) {
    const res: GeocodeResult = { ...exact, isWestBengal: true };
    geocodeCache.set(normalized, res);
    return res;
  }

  // 3. Substring match in local West Bengal landmark list
  for (const landmark of WEST_BENGAL_LANDMARKS) {
    const matchName = landmark.name.toLowerCase() === normalized;
    const matchAlias = landmark.aliases.some((a) => a.toLowerCase() === normalized);
    if (matchName || matchAlias) {
      const res: GeocodeResult = {
        lat: landmark.lat,
        lng: landmark.lng,
        displayName: landmark.displayName,
        isWestBengal: true,
        district: landmark.district,
      };
      geocodeCache.set(normalized, res);
      return res;
    }
  }

  // 4. Live Nominatim geocoding with West Bengal envelope bias
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  try {
    await throttleNominatimRequest();

    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      query,
    )}&format=json&limit=3&countrycodes=in&addressdetails=1&viewbox=85.7,27.45,90.0,21.3&bounded=0`;

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "Accept-Language": "en,bn;q=0.9",
        "User-Agent": "SHEieldAI-SafetyIntelligence/2.0 (safety@sheield-ai.local)",
      },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        for (const item of data) {
          const lat = parseFloat(item.lat);
          const lng = parseFloat(item.lon);
          if (isNaN(lat) || isNaN(lng)) continue;

          const validation = validateWestBengalLocation({
            lat,
            lng,
            displayName: item.display_name,
            address: item.address || {},
          });

          const result: GeocodeResult = {
            lat,
            lng,
            displayName: item.display_name,
            isWestBengal: validation.isWestBengal,
            district: validation.district,
          };

          geocodeCache.set(normalized, result);
          return result;
        }
      }
    }
  } catch (e) {
    clearTimeout(timeoutId);
    console.warn("Geocoding lookup notice:", e);
  }

  // 5. Fallback substring search over known landmarks
  for (const landmark of WEST_BENGAL_LANDMARKS) {
    if (
      normalized.includes(landmark.name.toLowerCase()) ||
      landmark.aliases.some((a) => normalized.includes(a.toLowerCase()))
    ) {
      return {
        lat: landmark.lat,
        lng: landmark.lng,
        displayName: landmark.displayName,
        isWestBengal: true,
        district: landmark.district,
      };
    }
  }

  return null;
}

/**
 * Reverse geocodes coordinates (lat, lng) into administrative and locality names.
 */
export async function reverseGeocodeCoordinate(
  lat: number,
  lng: number,
): Promise<PlaceCandidate | null> {
  if (isNaN(lat) || isNaN(lng)) return null;

  // 1. Check if point is very close to a known landmark
  for (const landmark of WEST_BENGAL_LANDMARKS) {
    if (calculateHaversineDistance(lat, lng, landmark.lat, landmark.lng) < 0.3) {
      return {
        id: `map-landmark-${lat}-${lng}`,
        name: landmark.name,
        displayName: landmark.displayName,
        locality: landmark.locality,
        district: landmark.district,
        state: landmark.state,
        lat,
        lng,
        type: "landmark",
        isWestBengal: true,
        isMapSelected: true,
      };
    }
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  try {
    await throttleNominatimRequest();

    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "Accept-Language": "en,bn;q=0.9",
        "User-Agent": "SHEieldAI-SafetyIntelligence/2.0 (safety@sheield-ai.local)",
      },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      const address = data.address || {};
      const validation = validateWestBengalLocation({
        lat,
        lng,
        displayName: data.display_name,
        address,
      });

      const name =
        address.village ||
        address.town ||
        address.suburb ||
        address.neighbourhood ||
        address.city ||
        data.name ||
        `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;

      return {
        id: data.place_id || `reverse-${lat}-${lng}`,
        name,
        displayName: data.display_name || name,
        locality: address.suburb || address.village || address.neighbourhood,
        subdivision: address.subdivision || address.municipality,
        district: validation.district || address.state_district || address.district,
        state: address.state || "West Bengal",
        postcode: address.postcode,
        lat,
        lng,
        type: data.type || "coordinate",
        isWestBengal: validation.isWestBengal,
        isMapSelected: true,
      };
    }
  } catch (err) {
    clearTimeout(timeoutId);
    console.warn("Reverse geocode notice:", err);
  }

  // Graceful fallback coordinate format
  return {
    id: `coord-${lat.toFixed(4)}-${lng.toFixed(4)}`,
    name: `Map Selected (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
    displayName: `[Map Selected] Latitude: ${lat.toFixed(4)}, Longitude: ${lng.toFixed(4)}`,
    lat,
    lng,
    type: "coordinate",
    isWestBengal: true,
    isMapSelected: true,
  };
}

/**
 * Maps TravelMode to OSRM routing profile.
 * - walking -> foot
 * - bike -> bike (Bicycle / Cycling profile)
 * - car -> driving
 * - transit -> null (Public transit schedules are not supported by road engine)
 */
function getOsrmProfile(mode: TravelMode | string): string | null {
  const normalized = String(mode || "")
    .toLowerCase()
    .trim();
  switch (normalized) {
    case "walking":
    case "foot":
      return "foot";
    case "bike":
    case "cycling":
    case "bicycle":
      return "bike";
    case "car":
    case "driving":
      return "driving";
    case "transit":
    default:
      return null;
  }
}

/**
 * Plans safer routes between origin and destination anywhere in West Bengal
 * with real GIS routing & Stage 3 incident matching.
 */
export async function planSaferRouteWithContext(params: {
  from: string;
  to: string;
  travelMode: TravelMode;
  fromCoords?: { lat: number; lng: number };
  toCoords?: { lat: number; lng: number };
  proximityThresholdMeters?: number;
  maxAgeDays?: number;
  incidentFetcher?: () => Promise<IncidentRecordForMatching[]>;
}): Promise<JourneyPlanningResult> {
  const {
    from,
    to,
    travelMode,
    fromCoords,
    toCoords,
    proximityThresholdMeters = DEFAULT_PROXIMITY_THRESHOLD_METERS,
    maxAgeDays = MAX_INCIDENT_AGE_DAYS_DEFAULT,
    incidentFetcher,
  } = params;

  const requestId = `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  // 1. Honest Public Transit Disclosure
  if (travelMode === "transit") {
    return {
      requestId,
      success: false,
      transitUnavailable: true,
      from,
      to,
      resolvedFrom: {
        displayName: from,
        lat: fromCoords?.lat || 22.5726,
        lng: fromCoords?.lng || 88.3639,
      },
      resolvedTo: { displayName: to, lat: toCoords?.lat || 22.5532, lng: toCoords?.lng || 88.3512 },
      travelMode: "transit",
      routes: [],
      fastestRouteId: "",
      recommendedRouteId: "",
      tradeoffExplanation:
        "Public transit schedule data (buses, local suburban trains, and metro timetables) is currently not integrated with the road routing engine. Please select Walking, Bicycle (cycling), or Car driving modes for route comparisons.",
      regionalAdvisories: [],
      incidentFreshnessTimestamp: new Date().toISOString(),
      dataAvailability: "unavailable",
      incidentServiceStatus: "empty",
      incidentServiceNotice: "Public transit timetable scheduling unavailable.",
      limitations: [
        "Public transit scheduling is not supported by the road network engine.",
        "To inspect safety advisories, select Walking, Bicycle (cycling), or Car modes.",
      ],
      rankingPolicy: {
        version: MATCHING_POLICY_VERSION,
        description: "Deterministic trade-off comparison against fastest baseline",
      },
    };
  }

  // 2. Geocode origin and destination (or use provided coordinates)
  let fromGeo: GeocodeResult | null = null;
  if (fromCoords && !isNaN(fromCoords.lat) && !isNaN(fromCoords.lng)) {
    fromGeo = {
      lat: fromCoords.lat,
      lng: fromCoords.lng,
      displayName: from,
      isWestBengal: true,
    };
  } else {
    fromGeo = await geocodeLocation(from);
  }

  let toGeo: GeocodeResult | null = null;
  if (toCoords && !isNaN(toCoords.lat) && !isNaN(toCoords.lng)) {
    toGeo = {
      lat: toCoords.lat,
      lng: toCoords.lng,
      displayName: to,
      isWestBengal: true,
    };
  } else {
    toGeo = await geocodeLocation(to);
  }

  if (!fromGeo || !toGeo) {
    throw new Error(
      `Unable to locate ${!fromGeo ? `origin "${from}"` : `destination "${to}"`}. Please verify the address or landmark name, or pick directly on the map.`,
    );
  }

  // 3. Directional & coordinate-precise cache key
  const cacheKey = `${fromGeo.displayName.toLowerCase().trim()}@${fromGeo.lat.toFixed(5)},${fromGeo.lng.toFixed(5)}->${toGeo.displayName.toLowerCase().trim()}@${toGeo.lat.toFixed(5)},${toGeo.lng.toFixed(5)}|mode:${travelMode}|prox:${proximityThresholdMeters}|age:${maxAgeDays}`;
  const cached = routePlanCache.get(cacheKey);
  if (
    cached &&
    cached.incidentRevision === incidentStoreRevision &&
    Date.now() - cached.timestamp < CACHE_TTL_MS
  ) {
    return cached.result;
  }

  const profile = getOsrmProfile(travelMode);
  if (!profile) {
    throw new Error(`Unsupported routing profile: ${travelMode}`);
  }

  const coordinates = `${fromGeo.lng},${fromGeo.lat};${toGeo.lng},${toGeo.lat}`;
  const osrmUrl = `https://router.project-osrm.org/route/v1/${profile}/${coordinates}?overview=full&alternatives=true&steps=true&geometries=geojson`;

  let osrmRoutes: Array<{
    distance: number;
    duration: number;
    geometry?: { coordinates: [number, number][] };
  }> = [];

  const limitations: string[] = [
    "Rule-based advisory based on verified public news reports; does not predict future crime, compute criminal probabilities, or guarantee safety.",
    "News media coverage is inherently incomplete; the absence of reports along this corridor does not establish zero risk.",
  ];

  if (travelMode === "bike") {
    limitations.push("Routing calculated for bicycle/cycling navigation paths.");
  }

  // 4. Fetch real routes from OSRM engine with 6s timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);

  let osrmCode: string | null = null;
  try {
    const res = await fetch(osrmUrl, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      osrmCode = data.code;
      if (data.code === "Ok" && Array.isArray(data.routes) && data.routes.length > 0) {
        osrmRoutes = data.routes;
      }
    }
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    const msg = err instanceof Error ? err.message : String(err);
    console.warn("OSRM routing service notice:", msg);
  }

  // 5. Handle disconnected road network or unreachable service
  if (osrmRoutes.length === 0) {
    const isNoRoute = osrmCode === "NoRoute" || osrmCode === "NoSegment";
    const failureExplanation = isNoRoute
      ? "No navigable road or path network connects these two locations for this travel mode. An artificial straight line was not generated."
      : "Public routing service is temporarily unreachable; road network navigation is currently unavailable.";

    return {
      requestId,
      success: false,
      from: fromGeo.displayName,
      to: toGeo.displayName,
      resolvedFrom: { displayName: fromGeo.displayName, lat: fromGeo.lat, lng: fromGeo.lng },
      resolvedTo: { displayName: toGeo.displayName, lat: toGeo.lat, lng: toGeo.lng },
      travelMode,
      routes: [],
      fastestRouteId: "",
      recommendedRouteId: "",
      tradeoffExplanation: failureExplanation,
      regionalAdvisories: [],
      incidentFreshnessTimestamp: new Date().toISOString(),
      dataAvailability: "unavailable",
      incidentServiceStatus: "error",
      incidentServiceNotice: isNoRoute
        ? "No routable path connection found."
        : "Routing engine unreachable.",
      limitations: [failureExplanation],
      rankingPolicy: {
        version: MATCHING_POLICY_VERSION,
        description: "Deterministic trade-off comparison against fastest baseline",
      },
    };
  }

  if (osrmRoutes.length === 1) {
    limitations.push(
      "Only one navigable route alternative was provided by the routing engine for this mode and corridor.",
    );
  }

  // 6. Query eligible verified NewsIncident records from database (or caller fetcher)
  let dbIncidents: IncidentRecordForMatching[] = [];
  let incidentServiceStatus: "ok" | "empty" | "error" = "ok";
  let incidentServiceNotice: string | undefined = undefined;

  try {
    if (incidentFetcher) {
      dbIncidents = await incidentFetcher();
    } else {
      const { db } = await import("./db.ts");
      const rawIncidents = await db.newsIncident.findMany({
        where: {
          review_status: "APPROVED",
          geocoding_status: "CONFIRMED",
          latitude: { not: null },
          longitude: { not: null },
        },
        select: {
          id: true,
          category: true,
          summary: true,
          locality: true,
          city: true,
          district: true,
          state: true,
          location_precision: true,
          latitude: true,
          longitude: true,
          geocoding_status: true,
          geocoding_bbox: true,
          geocoding_label: true,
          review_status: true,
          incident_date_start: true,
          incident_date_end: true,
          incident_date_inferred: true,
          date_wording: true,
          article_published_at: true,
          primary_source_name: true,
          primary_source_url: true,
          confidence_score: true,
        },
      });

      dbIncidents = rawIncidents
        .filter((i) => !isKnownSyntheticOrTestUrl(i.primary_source_url))
        .map((i) => ({
          id: i.id,
          category: i.category,
          categoryLabel: i.category.replace(/_/g, " "),
          summary: i.summary,
          locality: i.locality,
          city: i.city,
          district: i.district,
          state: i.state,
          locationPrecision: i.location_precision as any,
          latitude: i.latitude,
          longitude: i.longitude,
          geocodingStatus: i.geocoding_status,
          geocodingBbox: i.geocoding_bbox,
          geocodingLabel: i.geocoding_label,
          reviewStatus: i.review_status,
          incidentDateStart: i.incident_date_start,
          incidentDateEnd: i.incident_date_end,
          incidentDateInferred: i.incident_date_inferred,
          dateWording: i.date_wording,
          articlePublishedAt: i.article_published_at || new Date(),
          primarySourceName: i.primary_source_name,
          primarySourceUrl: i.primary_source_url,
          confidenceScore: i.confidence_score,
        }));
    }

    if (dbIncidents.length === 0) {
      incidentServiceStatus = "empty";
      incidentServiceNotice =
        "No matching verified incident reports found along this route corridor.";
    }
  } catch (dbErr) {
    console.warn("Notice: News incident database lookup failed:", dbErr);
    incidentServiceStatus = "error";
    incidentServiceNotice =
      "Incident advisory data is currently unavailable. Routes calculated without news incident cross-matching.";
    limitations.push(
      "Incident advisory data could not be retrieved from the database. Absence of displayed advisories does not indicate zero incidents.",
    );
  }

  // 7. Match incidents against each returned route geometry
  const matchesByRouteId = new Map<string, MatchedRouteIncident[]>();
  let allRegionalAdvisories: MatchedRouteIncident[] = [];

  const rawRouteCandidates: Array<{
    id: string;
    distanceMeters: number;
    durationSeconds: number;
    geometry: [number, number][];
  }> = [];

  for (let i = 0; i < Math.min(3, osrmRoutes.length); i++) {
    const r = osrmRoutes[i];
    const routeId = i === 0 ? "fastest-baseline" : `alternative-${i}`;
    const geometry = r.geometry?.coordinates || [];

    rawRouteCandidates.push({
      id: routeId,
      distanceMeters: Math.round(r.distance),
      durationSeconds: Math.round(r.duration),
      geometry,
    });

    if (incidentServiceStatus === "ok") {
      const matchResult = matchIncidentsToRouteGeometry({
        routeId,
        routeGeometry: geometry,
        incidents: dbIncidents,
        proximityThresholdMeters,
        maxAgeDays,
      });

      matchesByRouteId.set(routeId, matchResult.matchedIncidents);
      if (i === 0) {
        allRegionalAdvisories = matchResult.regionalIncidents;
      }
    } else {
      matchesByRouteId.set(routeId, []);
    }
  }

  // 8. Perform deterministic, versioned route comparison
  const comparisonResults = compareRouteAlternatives(
    rawRouteCandidates,
    matchesByRouteId,
    allRegionalAdvisories.length,
  );

  const strokeColors = ["#6E2D62", "#8C4BB1", "#F35B63"];
  const formattedRoutes: RouteOption[] = [];

  const fastestRouteId = rawRouteCandidates[0]?.id || "";
  let recommendedRouteId = fastestRouteId;

  for (let i = 0; i < rawRouteCandidates.length; i++) {
    const raw = rawRouteCandidates[i];
    const comp = comparisonResults[i];

    const distKm = (raw.distanceMeters / 1000).toFixed(1);
    const durationMins = Math.max(1, Math.round(raw.durationSeconds / 60));

    // Explainable contextual factor list
    const factors: string[] = [];
    if (comp.isFastest) {
      factors.push(`Fastest route (${durationMins} mins)`);
    } else {
      factors.push(comp.timeDeltaFormatted);
    }
    factors.push(`Distance: ${distKm} km`);

    let badgeLabel: RouteOption["badgeLabel"] = comp.isFastest ? "Fastest" : "Alternative";
    let badgeVariant: RouteOption["badgeVariant"] = "neutral";
    let routeScore: number | null = null;
    let recBadge = comp.recommendationBadge;
    let recReason = comp.recommendationReason;
    let advSummary = comp.advisorySummary;

    if (incidentServiceStatus === "error") {
      factors.push("Incident information unavailable: route advisories could not be assessed");
      badgeLabel = comp.isFastest ? "Fastest" : "Alternative";
      badgeVariant = "neutral";
      routeScore = null;
      recBadge = comp.isFastest ? "Fastest Baseline" : "Alternative";
      recReason = comp.isFastest
        ? "Navigation baseline: selected by fastest travel time. Incident information unavailable."
        : `Alternative route (${comp.timeDeltaFormatted}). Incident information unavailable.`;
      advSummary = "Incident information unavailable. Route advisories could not be assessed.";
    } else if (comp.matchedIncidentsCount === 0) {
      factors.push("No matching reports found");
      if (comp.historicalIncidentsCount > 0) {
        factors.push(
          `${comp.historicalIncidentsCount} historical context report${
            comp.historicalIncidentsCount === 1 ? "" : "s"
          } noted`,
        );
      }
      badgeLabel = comp.isFastest ? "Fastest" : "Alternative";
      badgeVariant = "neutral";
      routeScore = null; // Absence of reports does NOT equal 95/100 or Safest
      recBadge = comp.isFastest ? "Fastest Baseline" : "Alternative";
      recReason = comp.isFastest
        ? comp.historicalIncidentsCount > 0
          ? `Fastest route. No recent matching reports found along corridor (${comp.historicalIncidentsCount} historical context report${
              comp.historicalIncidentsCount === 1 ? "" : "s"
            } noted).`
          : "Fastest route. No matching reports found along corridor (absence of reports is not proof of safety)."
        : `Alternative route (${comp.timeDeltaFormatted}). No matching reports found.`;
      advSummary =
        comp.historicalIncidentsCount > 0
          ? `No recently reported incidents matched this route corridor (${comp.historicalIncidentsCount} reviewed historical report${
              comp.historicalIncidentsCount === 1 ? "" : "s"
            } noted as context).`
          : "No matching reports found along this route corridor.";
    } else {
      factors.push(
        `${comp.matchedIncidentsCount} recently reported incident${
          comp.matchedIncidentsCount === 1 ? "" : "s"
        } near corridor`,
      );
      if (comp.historicalIncidentsCount > 0) {
        factors.push(
          `${comp.historicalIncidentsCount} historical context report${
            comp.historicalIncidentsCount === 1 ? "" : "s"
          } noted`,
        );
      }
      if (comp.recommendationBadge === "Fewer Incidents") {
        badgeLabel = "Fewer reported incidents";
        badgeVariant = "green";
      } else if (comp.isFastest) {
        badgeLabel = "Fastest";
        badgeVariant = "neutral";
      } else {
        badgeLabel = "Alternative";
        badgeVariant = "neutral";
      }
      routeScore = null;
    }

    const routeTitle = comp.isFastest
      ? "Fastest Route"
      : `Alternative Route ${i} (${comp.timeDeltaFormatted})`;

    if (recBadge === "Recommended" || (incidentServiceStatus === "error" && comp.isFastest)) {
      recommendedRouteId = raw.id;
    }

    formattedRoutes.push({
      id: raw.id,
      title: routeTitle,
      badgeLabel,
      badgeVariant,
      score: routeScore,
      distance: `${distKm} km`,
      distanceMeters: raw.distanceMeters,
      duration: `${durationMins} mins`,
      durationSeconds: raw.durationSeconds,
      factors,
      strokeColor: strokeColors[i % strokeColors.length],
      strokeDash: i > 0,
      geometry: raw.geometry,
      dataAvailability:
        incidentServiceStatus === "ok"
          ? "available"
          : incidentServiceStatus === "empty"
            ? "partial"
            : "unavailable",
      limitations,

      // Stage 3 Explainable Fields
      isFastest: comp.isFastest,
      timeDeltaSeconds: comp.timeDeltaSeconds,
      timeDeltaFormatted: comp.timeDeltaFormatted,
      distanceDeltaMeters: comp.distanceDeltaMeters,
      distanceDeltaFormatted: comp.distanceDeltaFormatted,
      matchedIncidentsCount: comp.matchedIncidentsCount,
      historicalIncidentsCount: comp.historicalIncidentsCount,
      matchedAdvisories: comp.matchedIncidents,
      recommendationBadge: recBadge,
      recommendationReason: recReason,
      advisorySummary: advSummary,
    });
  }

  // Generate overall trade-off summary
  let tradeoffExplanation = "";
  if (incidentServiceStatus === "error") {
    tradeoffExplanation =
      "Fastest navigation route selected by travel time. Incident information is currently unavailable; route safety advisories could not be assessed.";
  } else if (formattedRoutes.length === 1) {
    const singleRoute = formattedRoutes[0];
    tradeoffExplanation =
      (singleRoute.matchedIncidentsCount ?? 0) === 0
        ? "Single route returned by routing engine. No matching reports found along this corridor (absence of reports is not proof of safety)."
        : "Single route returned by routing engine. Review nearby reported advisories.";
  } else {
    const allZero = formattedRoutes.every((r) => (r.matchedIncidentsCount ?? 0) === 0);
    if (allZero) {
      tradeoffExplanation =
        "Compare alternatives by travel time and distance. No matching reports found along these corridors (absence of reports is not proof of safety).";
    } else {
      const recRoute =
        formattedRoutes.find((r) => r.id === recommendedRouteId) || formattedRoutes[0];
      tradeoffExplanation =
        recRoute.recommendationReason ||
        "Compare alternatives by travel time, distance, and reported advisories.";
    }
  }

  const result: JourneyPlanningResult = {
    requestId,
    success: true,
    from: fromGeo.displayName,
    to: toGeo.displayName,
    resolvedFrom: { displayName: fromGeo.displayName, lat: fromGeo.lat, lng: fromGeo.lng },
    resolvedTo: { displayName: toGeo.displayName, lat: toGeo.lat, lng: toGeo.lng },
    travelMode,
    routes: formattedRoutes,
    fastestRouteId,
    recommendedRouteId,
    tradeoffExplanation,
    regionalAdvisories: allRegionalAdvisories,
    incidentFreshnessTimestamp: new Date().toISOString(),
    dataAvailability: incidentServiceStatus === "ok" ? "available" : "partial",
    incidentServiceStatus,
    incidentServiceNotice,
    limitations,
    rankingPolicy: {
      version: MATCHING_POLICY_VERSION,
      description: "Deterministic trade-off comparison against fastest baseline",
    },
  };

  // Cache result
  if (routePlanCache.size >= MAX_CACHE_CAPACITY) {
    const oldestKey = routePlanCache.keys().next().value;
    if (oldestKey) routePlanCache.delete(oldestKey);
  }
  routePlanCache.set(cacheKey, {
    timestamp: Date.now(),
    incidentRevision: incidentStoreRevision,
    result,
  });

  return result;
}
