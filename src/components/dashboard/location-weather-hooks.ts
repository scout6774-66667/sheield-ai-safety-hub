import { createContext, useContext } from "react";
import type { CurrentConditionData } from "@/lib/safety-intelligence-types";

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

export interface LocationWeatherContextValue {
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

export const LocationWeatherContext = createContext<LocationWeatherContextValue | null>(null);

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

export function useLocationWeather(): LocationWeatherContextValue {
  const ctx = useContext(LocationWeatherContext);
  if (!ctx) {
    throw new Error("useLocationWeather must be used inside LocationWeatherProvider.");
  }
  return ctx;
}
