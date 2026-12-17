import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { getCentralizedWeather } from "@/lib/dashboard.server";
import { reverseGeocodePlace, searchPlaceCandidates } from "@/lib/safety-intelligence.server";
import {
  DEFAULT_ASSESSMENT_LOCATION,
  type CurrentConditionData,
} from "@/lib/safety-intelligence-types";

export type LocationSourceType = "gps" | "manual" | "default";

export interface CentralizedLocation {
  lat: number;
  lng: number;
  displayName: string;
  source: LocationSourceType;
  updatedAt: string;
  accuracyMeters?: number | null;
  district?: string;
  city?: string;
  state?: string;
}

interface LocationWeatherContextValue {
  location: CentralizedLocation;
  weather: CurrentConditionData | null;
  weatherLoading: boolean;
  gpsStatus: "idle" | "detecting" | "granted" | "denied" | "unavailable";
  detectGpsLocation: () => Promise<CentralizedLocation | null>;
  setManualLocation: (loc: {
    lat: number;
    lng: number;
    displayName: string;
    district?: string;
    city?: string;
    state?: string;
  }) => void;
  resetToDefaultLocation: () => void;
  refreshWeather: (forceRefresh?: boolean) => Promise<void>;
  syncWeatherFromSafetyIntelligence: (
    conditions: CurrentConditionData,
    lat: number,
    lng: number,
  ) => void;
}

const WEATHER_POLL_INTERVAL_MS = 5 * 60 * 1000;

const LocationWeatherContext = createContext<LocationWeatherContextValue | null>(null);

export function formatLocationSourceLabel(source: LocationSourceType): string {
  switch (source) {
    case "gps":
      return "Device GPS";
    case "manual":
      return "ACTIVE LOCATION";
    case "default":
    default:
      return "DEFAULT LOCATION";
  }
}

export const LocationWeatherProvider: React.FC<{
  initialWeather?: CurrentConditionData | null;
  activeJourney?: {
    from_name?: string;
    start_lat?: number | null;
    start_lng?: number | null;
  } | null;
  children: React.ReactNode;
}> = ({ initialWeather = null, activeJourney = null, children }) => {
  const initialLocation = useMemo<CentralizedLocation>(() => {
    if (
      activeJourney?.from_name &&
      typeof activeJourney.start_lat === "number" &&
      typeof activeJourney.start_lng === "number"
    ) {
      return {
        lat: activeJourney.start_lat,
        lng: activeJourney.start_lng,
        displayName: activeJourney.from_name,
        source: "manual",
        updatedAt: new Date().toISOString(),
      };
    }
    return {
      lat: DEFAULT_ASSESSMENT_LOCATION.lat,
      lng: DEFAULT_ASSESSMENT_LOCATION.lng,
      displayName: DEFAULT_ASSESSMENT_LOCATION.name,
      source: "manual",
      updatedAt: new Date().toISOString(),
      district: DEFAULT_ASSESSMENT_LOCATION.district,
      city: "Kolkata",
      state: DEFAULT_ASSESSMENT_LOCATION.state,
    };
  }, [activeJourney?.from_name, activeJourney?.start_lat, activeJourney?.start_lng]);

  const [location, setLocation] = useState<CentralizedLocation>(initialLocation);
  const geocodedInitialRef = useRef(false);

  // Resolve Salt Lake, Sector V, Kolkata coordinates via existing geocoding service on mount
  useEffect(() => {
    if (geocodedInitialRef.current || activeJourney?.from_name) return;
    geocodedInitialRef.current = true;
    let cancelled = false;

    void searchPlaceCandidates({ data: { query: "Salt Lake Sector V, Kolkata" } })
      .then((candidates) => {
        if (cancelled || !Array.isArray(candidates) || candidates.length === 0) return;
        const best = candidates[0];
        if (
          typeof best.lat === "number" &&
          typeof best.lng === "number" &&
          Number.isFinite(best.lat) &&
          Number.isFinite(best.lng)
        ) {
          setLocation((prev) => {
            // Do not overwrite if user already triggered GPS or selected another location
            if (prev.source === "gps" || prev.displayName !== DEFAULT_ASSESSMENT_LOCATION.name) {
              return prev;
            }
            const moved =
              Math.abs(prev.lat - best.lat) > 0.0005 || Math.abs(prev.lng - best.lng) > 0.0005;
            if (!moved) return prev;
            return {
              ...prev,
              lat: best.lat,
              lng: best.lng,
              city: best.locality || prev.city,
              district: best.district || prev.district,
              state: best.state || prev.state,
              source: "manual",
              updatedAt: new Date().toISOString(),
            };
          });
        }
      })
      .catch(() => {
        // Keep configured Salt Lake Sector V fallback coordinates if geocoder is unreachable
      });

    return () => {
      cancelled = true;
    };
  }, [activeJourney?.from_name]);
  const [weather, setWeather] = useState<CurrentConditionData | null>(initialWeather);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(!initialWeather);
  const [gpsStatus, setGpsStatus] = useState<
    "idle" | "detecting" | "granted" | "denied" | "unavailable"
  >("idle");

  const reqSeqRef = useRef<number>(0);
  const lastFetchedAtRef = useRef<number>(initialWeather?.fetchedAt ? Date.now() : 0);
  const lastCoordKeyRef = useRef<string>(
    initialWeather ? `${initialLocation.lat.toFixed(2)},${initialLocation.lng.toFixed(2)}` : "",
  );
  const locationRef = useRef<CentralizedLocation>(location);
  locationRef.current = location;

  const fetchWeatherForLocation = useCallback(
    async (target: CentralizedLocation, forceRefresh = false) => {
      const seq = ++reqSeqRef.current;
      setWeatherLoading(true);
      try {
        const res = await getCentralizedWeather({
          data: {
            lat: target.lat,
            lng: target.lng,
            forceRefresh,
          },
        });
        if (seq !== reqSeqRef.current) return;
        setWeather(res);
        lastFetchedAtRef.current = Date.now();
        lastCoordKeyRef.current = `${target.lat.toFixed(2)},${target.lng.toFixed(2)}`;
      } catch {
        if (seq !== reqSeqRef.current) return;
        // Preserve existing weather only if marked stale, otherwise set unavailable
        setWeather((prev) =>
          prev && prev.availability === "available"
            ? {
                ...prev,
                cacheStatus: "STALE",
                isStale: true,
                updatedAgo: "Stale cached (refresh failed)",
              }
            : null,
        );
      } finally {
        if (seq === reqSeqRef.current) {
          setWeatherLoading(false);
        }
      }
    },
    [],
  );

  // Fetch when location changes (skipping initial mount if SSR already hydrated matching coords)
  useEffect(() => {
    const coordKey = `${location.lat.toFixed(2)},${location.lng.toFixed(2)}`;
    if (coordKey === lastCoordKeyRef.current && weather) {
      return;
    }
    void fetchWeatherForLocation(location, false);
  }, [location, fetchWeatherForLocation, weather]);

  // 5-minute polling when tab is visible + refresh on tab return if stale
  useEffect(() => {
    const handleVisibility = () => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastFetchedAtRef.current >= WEATHER_POLL_INTERVAL_MS
      ) {
        void fetchWeatherForLocation(locationRef.current, true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    const intervalId = setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchWeatherForLocation(locationRef.current, true);
      }
    }, WEATHER_POLL_INTERVAL_MS);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(intervalId);
    };
  }, [fetchWeatherForLocation]);

  const detectGpsLocation = useCallback(async (): Promise<CentralizedLocation | null> => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setGpsStatus("unavailable");
      toast.error("Device geolocation is not supported by this browser.");
      return null;
    }

    setGpsStatus("detecting");
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const accuracyMeters = Math.round(pos.coords.accuracy);
          let displayName = `GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
          let city: string | undefined;
          let district: string | undefined;
          let state: string | undefined;

          try {
            const place = await reverseGeocodePlace({ data: { lat, lng } });
            if (place?.displayName) {
              displayName = place.name || place.locality || place.displayName.split(",")[0];
              city = place.locality || place.name;
              district = place.district;
              state = place.state;
            }
          } catch {
            // Keep coordinate display name if reverse geocode is unavailable
          }

          const gpsLoc: CentralizedLocation = {
            lat,
            lng,
            displayName,
            source: "gps",
            updatedAt: new Date().toISOString(),
            accuracyMeters,
            city,
            district,
            state,
          };
          setGpsStatus("granted");
          setLocation(gpsLoc);
          toast.success(`GPS location updated: ${displayName}`);
          resolve(gpsLoc);
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            setGpsStatus("denied");
            toast.info(
              "Location permission denied. Continuing with current selected or default location.",
            );
          } else {
            setGpsStatus("unavailable");
            toast.info("Could not determine GPS position. Using current location.");
          }
          resolve(null);
        },
        { timeout: 8000, maximumAge: 60000, enableHighAccuracy: false },
      );
    });
  }, []);

  const setManualLocation = useCallback(
    (loc: {
      lat: number;
      lng: number;
      displayName: string;
      district?: string;
      city?: string;
      state?: string;
    }) => {
      setLocation({
        lat: loc.lat,
        lng: loc.lng,
        displayName: loc.displayName,
        source: "manual",
        updatedAt: new Date().toISOString(),
        district: loc.district,
        city: loc.city,
        state: loc.state,
      });
    },
    [],
  );

  const resetToDefaultLocation = useCallback(() => {
    setLocation({
      lat: DEFAULT_ASSESSMENT_LOCATION.lat,
      lng: DEFAULT_ASSESSMENT_LOCATION.lng,
      displayName: DEFAULT_ASSESSMENT_LOCATION.name,
      source: "default",
      updatedAt: new Date().toISOString(),
      district: DEFAULT_ASSESSMENT_LOCATION.district,
      city: DEFAULT_ASSESSMENT_LOCATION.city,
      state: DEFAULT_ASSESSMENT_LOCATION.state,
    });
  }, []);

  const refreshWeather = useCallback(
    async (forceRefresh = true) => {
      await fetchWeatherForLocation(locationRef.current, forceRefresh);
    },
    [fetchWeatherForLocation],
  );

  const syncWeatherFromSafetyIntelligence = useCallback(
    (conditions: CurrentConditionData, lat: number, lng: number) => {
      lastCoordKeyRef.current = `${lat.toFixed(2)},${lng.toFixed(2)}`;
      lastFetchedAtRef.current = Date.now();
      setWeather(conditions);
      setWeatherLoading(false);
    },
    [],
  );

  const value = useMemo<LocationWeatherContextValue>(
    () => ({
      location,
      weather,
      weatherLoading,
      gpsStatus,
      detectGpsLocation,
      setManualLocation,
      resetToDefaultLocation,
      refreshWeather,
      syncWeatherFromSafetyIntelligence,
    }),
    [
      location,
      weather,
      weatherLoading,
      gpsStatus,
      detectGpsLocation,
      setManualLocation,
      resetToDefaultLocation,
      refreshWeather,
      syncWeatherFromSafetyIntelligence,
    ],
  );

  return (
    <LocationWeatherContext.Provider value={value}>{children}</LocationWeatherContext.Provider>
  );
};

export function useLocationWeather(): LocationWeatherContextValue {
  const ctx = useContext(LocationWeatherContext);
  if (!ctx) {
    throw new Error("useLocationWeather must be used inside LocationWeatherProvider.");
  }
  return ctx;
}
