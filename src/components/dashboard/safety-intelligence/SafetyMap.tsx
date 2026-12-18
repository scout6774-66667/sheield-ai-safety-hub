import React, { useState, useEffect } from "react";
import {
  Map as MapIcon,
  Flame,
  ShieldCheck,
  Bus,
  Sun,
  Maximize2,
  Minimize2,
  Loader2,
  Newspaper,
} from "lucide-react";
import { toast } from "sonner";

import type {
  RouteOption,
  SafetyMapMarker,
  ActiveJourneyResult,
} from "@/lib/safety-intelligence-types";
import type { ReportedIncidentMapItem } from "@/lib/incident-extraction-types";
import type { SafetyLeafletMapProps, MapLayer } from "./SafetyLeafletMap";

export type { MapLayer };

interface SafetyMapProps {
  activeRouteId?: string;
  onSelectRoute?: (routeId: string) => void;
  mapFeatures?: {
    markers: SafetyMapMarker[];
    heatPoints: Array<{ lat: number; lng: number; intensity: number }>;
    safeZonesCount: number;
    incidentCount: number;
    lightingIssueCount: number;
    transitStopCount: number;
  };
  routes?: RouteOption[];
  activeJourney?: ActiveJourneyResult | null;
  selectedEndpoints?: {
    from?: { name: string; lat: number; lng: number } | null;
    to?: { name: string; lat: number; lng: number } | null;
  };
  userLocation?: {
    name: string;
    coordinates: { lat: number; lng: number };
    isGps?: boolean;
  };
  reportedIncidents?: ReportedIncidentMapItem[];
  selectedReportedIncidentId?: string;
  onSelectReportedIncident?: (id: string) => void;
  nearbyRadiusKm?: number;
  onSearchThisArea?: (center: { lat: number; lng: number }) => void;
  onSelectMarkerItem?: (id: string, type: string) => void;
  mapPickingTarget?: "from" | "to" | null;
  onCancelMapPick?: () => void;
  onPickMapLocation?: (target: "from" | "to", coords: { lat: number; lng: number }) => void;
  focusedFeature?: {
    id: string;
    type?: string;
    coords?: { lat: number; lng: number } | null;
    bbox?: [number, number, number, number] | null;
    title?: string;
  } | null;
  sourceHealth?: {
    community: "available" | "unavailable" | "partial";
    news: "available" | "unavailable" | "partial";
    safeZones: "available" | "unavailable" | "partial";
    transit: "available" | "unavailable" | "partial";
  };
}

export const SafetyMap: React.FC<SafetyMapProps> = ({
  activeRouteId = "fastest-baseline",
  onSelectRoute,
  mapFeatures,
  routes,
  activeJourney,
  selectedEndpoints,
  userLocation,
  reportedIncidents,
  selectedReportedIncidentId,
  onSelectReportedIncident,
  nearbyRadiusKm = 1,
  onSearchThisArea,
  onSelectMarkerItem,
  mapPickingTarget,
  onCancelMapPick,
  onPickMapLocation,
  focusedFeature,
  sourceHealth,
}) => {
  const [activeLayer, setActiveLayer] = useState<MapLayer>("safety");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [LeafletMapComponent, setLeafletMapComponent] =
    useState<React.ComponentType<SafetyLeafletMapProps> | null>(null);

  // Auto-enable relevant layer when a feature is selected from Nearby Insights
  useEffect(() => {
    if (!focusedFeature) return;
    setActiveLayer((prev) => {
      if (focusedFeature.type === "safe_zone" && prev !== "safezones" && prev !== "safety") {
        return "safezones";
      }
      if (focusedFeature.type === "lighting" && prev !== "lighting" && prev !== "safety") {
        return "lighting";
      }
      if (focusedFeature.type === "transport" && prev !== "transport" && prev !== "safety") {
        return "transport";
      }
      if (
        focusedFeature.type === "incident" &&
        prev !== "reported_incidents" &&
        prev !== "safety"
      ) {
        return "safety";
      }
      return prev;
    });
  }, [focusedFeature]);

  useEffect(() => {
    setIsClient(true);
    // Dynamically import Leaflet map component to prevent SSR window reference errors
    import("./SafetyLeafletMap")
      .then((mod) => {
        setLeafletMapComponent(() => mod.SafetyLeafletMap);
      })
      .catch((err) => {
        console.error("Failed to load interactive Leaflet map:", err);
      });
  }, []);

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div
      className={`bg-[#FFFEFD] rounded-[22px] border border-[#F0E4E9] shadow-[0_4px_20px_-4px_rgba(110,45,98,0.05)] overflow-hidden flex flex-col relative transition-all ${
        isFullscreen
          ? "fixed inset-4 z-50 rounded-2xl shadow-2xl h-[calc(100vh-2rem)]"
          : "h-[340px] md:h-[360px]"
      }`}
    >
      {/* Map Header Toolbar (Layer Pills & Fullscreen) */}
      <div className="absolute top-3 left-3 right-3 z-[1001] flex items-center justify-between pointer-events-none">
        {/* Layer Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-[calc(100%-48px)] scrollbar-none pointer-events-auto">
          {[
            {
              id: "safety",
              label: "Safety Map",
              icon: MapIcon,
              count: null,
              tooltip: `All safety features within ${nearbyRadiusKm} km circle`,
            },
            {
              id: "reported_incidents",
              label: "Reported Incidents",
              icon: Newspaper,
              count: reportedIncidents?.length ?? 0,
              tooltip: "Verified city-wide safety news reports on map",
            },
            {
              id: "heatmap",
              label: "Crime Heatmap",
              icon: Flame,
              count:
                sourceHealth?.community === "unavailable" && sourceHealth?.news === "unavailable"
                  ? "—"
                  : mapFeatures?.incidentCount,
              tooltip: `Active incidents in ${nearbyRadiusKm} km search circle`,
            },
            {
              id: "safezones",
              label: "Safe Zones",
              icon: ShieldCheck,
              count: sourceHealth?.safeZones === "unavailable" ? "—" : mapFeatures?.safeZonesCount,
              tooltip: `Verified police, hospitals, and shelters within ${nearbyRadiusKm} km circle`,
            },
            {
              id: "transport",
              label: "Public Transport",
              icon: Bus,
              count: sourceHealth?.transit === "unavailable" ? "—" : mapFeatures?.transitStopCount,
              tooltip: `Transit nodes and metro stations within ${nearbyRadiusKm} km circle`,
            },
            {
              id: "lighting",
              label: "Lighting",
              icon: Sun,
              count:
                sourceHealth?.community === "unavailable" ? "—" : mapFeatures?.lightingIssueCount,
              tooltip: `Reported lighting outages in ${nearbyRadiusKm} km search circle`,
            },
          ].map((layer) => {
            const Icon = layer.icon;
            const isActive = activeLayer === layer.id;
            return (
              <button
                key={layer.id}
                title={layer.tooltip}
                onClick={() => {
                  setActiveLayer(layer.id as MapLayer);
                  if (layer.count === "—") {
                    toast.info(
                      `${layer.label} telemetry feed is currently offline or unreachable.`,
                    );
                  } else if (layer.count === 0 && layer.id !== "safety") {
                    toast.info(
                      `No active ${layer.label.toLowerCase()} reports recorded in this ${nearbyRadiusKm} km sector.`,
                    );
                  } else {
                    toast.success(`Switched to ${layer.label} layer`);
                  }
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all shadow-xs cursor-pointer ${
                  isActive
                    ? "bg-[#6E2D62] text-white shadow-sm"
                    : "bg-white/95 text-[#6E2D62] border border-[#F0E4E9] hover:bg-[#FDF4F7]"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? "text-white" : "text-[#6E2D62]"}`} />
                <span>{layer.label}</span>
                {(typeof layer.count === "number" || typeof layer.count === "string") &&
                  layer.count !== null && (
                    <span
                      className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                        isActive ? "bg-white/25 text-white" : "bg-[#F8EBF0] text-[#6E2D62]"
                      }`}
                    >
                      {layer.count}
                    </span>
                  )}
              </button>
            );
          })}
        </div>

        {/* Fullscreen Button */}
        <button
          onClick={toggleFullscreen}
          title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Map"}
          className="h-8 w-8 rounded-xl bg-white/95 border border-[#F0E4E9] shadow-xs flex items-center justify-center text-[#54204E] hover:bg-[#FDF4F7] transition pointer-events-auto cursor-pointer"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
      </div>

      {/* Map Rendering Container */}
      <div className="relative flex-1 w-full h-full bg-[#FAF5F2] overflow-hidden">
        {isClient && LeafletMapComponent ? (
          <LeafletMapComponent
            activeLayer={activeLayer}
            activeRouteId={activeRouteId}
            onSelectRoute={onSelectRoute}
            mapFeatures={mapFeatures}
            routes={routes}
            activeJourney={activeJourney}
            selectedEndpoints={selectedEndpoints}
            userLocation={userLocation}
            isFullscreen={isFullscreen}
            reportedIncidents={reportedIncidents}
            selectedReportedIncidentId={selectedReportedIncidentId}
            onSelectReportedIncident={onSelectReportedIncident}
            nearbyRadiusKm={nearbyRadiusKm}
            onSearchThisArea={onSearchThisArea}
            onSelectMarkerItem={onSelectMarkerItem}
            mapPickingTarget={mapPickingTarget}
            onCancelMapPick={onCancelMapPick}
            onPickMapLocation={onPickMapLocation}
            focusedFeature={focusedFeature}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-[#FAF5F2] text-[#817180] gap-3">
            <Loader2 className="h-7 w-7 animate-spin text-[#6E2D62]" />
            <p className="text-xs font-medium">Initializing West Bengal Geographic Safety Map...</p>
          </div>
        )}
      </div>

      {/* Map Legend (Bottom Horizontal Strip) */}
      <div className="bg-[#FFFEFD] border-t border-[#F0E4E9] px-3.5 py-2 z-10 flex items-center justify-between overflow-x-auto scrollbar-none text-[11px] font-medium text-[#302139] gap-4">
        {/* Your Location */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="h-2.5 w-2.5 rounded-full bg-[#2563EB] ring-2 ring-[#93C5FD]" />
          <span className="whitespace-nowrap">
            {userLocation?.isGps ? "Your GPS Location" : "Search Center"}
          </span>
        </div>

        {/* Recommended Route */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="w-5 h-1 bg-[#6E2D62] rounded-full" />
          <span className="whitespace-nowrap">Recommended Route</span>
        </div>

        {/* Alternative Route */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="w-5 h-1 border-t-2 border-dashed border-[#8C4BB1]" />
          <span className="whitespace-nowrap">Alternative Route</span>
        </div>

        {/* Recent Incident */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[8px] border-b-[#F35B63]" />
          <span className="whitespace-nowrap">Recent Incident</span>
        </div>

        {/* Poor Lighting */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="h-2.5 w-2.5 rounded-full bg-[#F5B83D]" />
          <span className="whitespace-nowrap">Poor Lighting</span>
        </div>

        {/* Safe Zone */}
        <div className="flex items-center gap-1.5 shrink-0">
          <ShieldCheck className="h-3.5 w-3.5 text-[#26B875]" />
          <span className="whitespace-nowrap">Safe Zone</span>
        </div>

        {/* Verified News Incident */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="h-2.5 w-2.5 rounded-full bg-[#6E2D62] ring-2 ring-purple-300" />
          <span className="whitespace-nowrap">Reported News Incident</span>
        </div>

        {/* Public Transport */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="h-3 w-3 rounded bg-[#8C4BB1] flex items-center justify-center text-white text-[8px] font-bold">
            B
          </div>
          <span className="whitespace-nowrap">Public Transport</span>
        </div>
      </div>
    </div>
  );
};

export default SafetyMap;
