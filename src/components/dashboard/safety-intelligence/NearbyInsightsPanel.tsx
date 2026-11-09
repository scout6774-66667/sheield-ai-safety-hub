import React, { useState, useMemo } from "react";
import {
  AlertTriangle,
  Lightbulb,
  Bus,
  ShieldCheck,
  MapPin,
  ExternalLink,
  Navigation,
  Compass,
  RefreshCw,
  AlertCircle,
  Clock,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import type { NearbyInsight } from "@/lib/safety-intelligence-types";

export type InsightCategoryFilter = "all" | "incident" | "safe_zone" | "transport" | "lighting";

interface NearbyInsightsPanelProps {
  insights: NearbyInsight[];
  locationName?: string;
  hasLocation?: boolean;
  radiusKm?: 1 | 3 | 5;
  onRadiusChange?: (radius: 1 | 3 | 5) => void;
  onSelectInsight?: (insight: NearbyInsight) => void;
  onViewAll?: () => void;
  onDetectLocation?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  onGetDirections?: (destination: string, coords?: { lat: number; lng: number }) => void;
  locationError?: string | null;
}

export const NearbyInsightsPanel: React.FC<NearbyInsightsPanelProps> = ({
  insights,
  locationName = "Salt Lake, Sector V, Kolkata",
  hasLocation = true,
  radiusKm = 1,
  onRadiusChange,
  onSelectInsight,
  onViewAll,
  onDetectLocation,
  onRefresh,
  isRefreshing = false,
  onGetDirections,
  locationError,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<InsightCategoryFilter>("all");

  const counts = useMemo(() => {
    return {
      all: insights.length,
      incident: insights.filter((i) => i.category === "incident").length,
      safe_zone: insights.filter((i) => i.category === "safe_zone").length,
      transport: insights.filter((i) => i.category === "transport").length,
      lighting: insights.filter((i) => i.category === "lighting").length,
    };
  }, [insights]);

  const filteredInsights = useMemo(() => {
    return insights.filter((item) => {
      if (selectedFilter === "all") return true;
      return item.category === selectedFilter;
    });
  }, [insights, selectedFilter]);

  const getCategoryIcon = (category: NearbyInsight["category"]) => {
    switch (category) {
      case "incident":
        return (
          <div className="h-8 w-8 rounded-xl bg-[#FDECEE] text-[#F35B63] flex items-center justify-center shrink-0">
            <AlertTriangle className="h-4 w-4" strokeWidth={2.2} />
          </div>
        );
      case "lighting":
        return (
          <div className="h-8 w-8 rounded-xl bg-[#FEF7EA] text-[#F5B83D] flex items-center justify-center shrink-0">
            <Lightbulb className="h-4 w-4" strokeWidth={2.2} />
          </div>
        );
      case "transport":
        return (
          <div className="h-8 w-8 rounded-xl bg-[#F5ECF9] text-[#8C4BB1] flex items-center justify-center shrink-0">
            <Bus className="h-4 w-4" strokeWidth={2.2} />
          </div>
        );
      case "safe_zone":
        return (
          <div className="h-8 w-8 rounded-xl bg-[#E8F8F0] text-[#26B875] flex items-center justify-center shrink-0">
            <ShieldCheck className="h-4 w-4" strokeWidth={2.2} />
          </div>
        );
      default:
        return (
          <div className="h-8 w-8 rounded-xl bg-[#F5ECF9] text-[#8C4BB1] flex items-center justify-center shrink-0">
            <AlertTriangle className="h-4 w-4" strokeWidth={2.2} />
          </div>
        );
    }
  };

  const getBadgeStyle = (variant: NearbyInsight["badgeVariant"]) => {
    switch (variant) {
      case "red":
        return "bg-[#FDECEE] text-[#F35B63] border border-[#FAD4D8]";
      case "amber":
        return "bg-[#FEF7EA] text-[#D97706] border border-[#FDE68A]";
      case "purple":
        return "bg-[#F5ECF9] text-[#8C4BB1] border border-[#E9D5FF]";
      case "green":
      default:
        return "bg-[#E8F8F0] text-[#26B875] border border-[#D1F2E2]";
    }
  };

  const filterTabs = [
    { id: "all", label: "All", count: counts.all },
    { id: "incident", label: "Incidents", count: counts.incident },
    { id: "safe_zone", label: "Safe Zones", count: counts.safe_zone },
    { id: "transport", label: "Transport", count: counts.transport },
    { id: "lighting", label: "Lighting", count: counts.lighting },
  ];

  const getEmptyMessage = () => {
    switch (selectedFilter) {
      case "incident":
        return `No eligible reported incidents found within ${radiusKm} km.`;
      case "safe_zone":
        return `No listed safe-zone facilities found within ${radiusKm} km.`;
      case "transport":
        return `No transport locations found within ${radiusKm} km.`;
      case "lighting":
        return `No street lighting issues reported within ${radiusKm} km.`;
      case "all":
      default:
        return `No nearby reports, facilities, or transit hubs found within ${radiusKm} km.`;
    }
  };

  // State: No location selected
  if (!hasLocation) {
    return (
      <div className="bg-[#FFFEFD] rounded-[22px] border border-[#F0E4E9] p-5 shadow-[0_4px_20px_-4px_rgba(110,45,98,0.05)] flex flex-col justify-center items-center text-center h-full min-h-[340px]">
        <div className="h-12 w-12 rounded-full bg-[#F5ECF9] text-[#6E2D62] flex items-center justify-center mb-3">
          <Compass className="h-6 w-6" />
        </div>
        <h3 className="font-serif font-bold text-[#54204E] text-base mb-1">
          Choose a location to see nearby insights
        </h3>
        <p className="text-xs text-[#817180] max-w-xs mb-4">
          Select an area from the location selector or enable your device GPS to view verified
          safety incidents, safe havens, and transit hubs.
        </p>
        {onDetectLocation && (
          <button
            onClick={onDetectLocation}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-[#6E2D62] text-white hover:bg-[#54204E] transition shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Use My Location</span>
          </button>
        )}
      </div>
    );
  }

  // State: Geolocation permission denied / error
  if (locationError) {
    return (
      <div className="bg-[#FFFEFD] rounded-[22px] border border-[#F0E4E9] p-5 shadow-[0_4px_20px_-4px_rgba(110,45,98,0.05)] flex flex-col justify-center items-center text-center h-full min-h-[340px]">
        <div className="h-12 w-12 rounded-full bg-[#FEF2F2] text-[#991B1B] flex items-center justify-center mb-3">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h3 className="font-serif font-bold text-[#991B1B] text-sm mb-1">
          Location Access Restricted
        </h3>
        <p className="text-xs text-[#817180] max-w-xs mb-4 leading-relaxed">{locationError}</p>
        <p className="text-[11px] text-[#A69AA5] mb-3">
          Showing fallback intelligence for Kolkata metropolitan corridor.
        </p>
        {onDetectLocation && (
          <button
            onClick={onDetectLocation}
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-[#F0E4E9] bg-white text-[#6E2D62] hover:bg-[#FDF4F7] transition cursor-pointer"
          >
            Retry Location Detection
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="bg-[#FFFEFD] rounded-[22px] border border-[#F0E4E9] p-5 shadow-[0_4px_20px_-4px_rgba(110,45,98,0.05)] flex flex-col justify-between h-full transition-all hover:shadow-[0_8px_25px_-4px_rgba(110,45,98,0.08)]">
      {/* Header */}
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-serif font-bold text-[#54204E] text-[15px] tracking-tight flex items-center gap-1.5">
              <span>Nearby Insights</span>
              <span className="text-[#8C4BB1] font-sans text-xs">({radiusKm} km)</span>
            </h3>
            <p className="text-[11px] text-[#817180] truncate mt-0.5" title={locationName}>
              Center: <span className="font-medium text-[#54204E]">{locationName}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Compact Radius Switcher */}
            {onRadiusChange && (
              <div className="inline-flex rounded-full p-0.5 bg-[#F5ECF9] border border-[#F0E4E9]">
                {([1, 3, 5] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => onRadiusChange(r)}
                    title={`Search within ${r} km`}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                      radiusKm === r
                        ? "bg-[#6E2D62] text-white shadow-xs"
                        : "text-[#6E2D62] hover:bg-white/60"
                    }`}
                  >
                    {r}k
                  </button>
                ))}
              </div>
            )}

            {/* Refresh Button */}
            {onRefresh && (
              <button
                onClick={onRefresh}
                title="Refresh nearby intelligence"
                disabled={isRefreshing}
                className="p-1 rounded-full text-[#817180] hover:text-[#6E2D62] hover:bg-[#FDF4F7] transition cursor-pointer"
              >
                <RefreshCw className={`h-3 w-3 ${isRefreshing ? "animate-spin" : ""}`} />
              </button>
            )}

            {/* View All Button */}
            <button
              onClick={() => {
                if (onViewAll) onViewAll();
                else toast.info("Opening full archive of nearby community insights");
              }}
              className="text-xs font-semibold text-[#8C4BB1] hover:text-[#6E2D62] transition-colors cursor-pointer whitespace-nowrap"
            >
              View All ({counts.all})
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 mt-3 scrollbar-none">
          {filterTabs.map((tab) => {
            const isActive = selectedFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedFilter(tab.id as InsightCategoryFilter)}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all shrink-0 flex items-center gap-1 cursor-pointer ${
                  isActive
                    ? "bg-[#6E2D62] text-white shadow-xs"
                    : "bg-white text-[#6E2D62] border border-[#F0E4E9] hover:bg-[#FDF4F7]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[9px] font-bold ${
                    isActive ? "bg-white/25 text-white" : "bg-[#F8EBF0] text-[#6E2D62]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Insights List (Shows top 4) */}
      <div className="space-y-2.5 mt-3 flex-1 overflow-hidden">
        {filteredInsights.length === 0 ? (
          <div className="py-7 text-center">
            <div className="h-9 w-9 mx-auto rounded-full bg-[#F5ECF9] text-[#6E2D62] flex items-center justify-center mb-2">
              <Layers className="h-4.5 w-4.5" />
            </div>
            <p className="text-xs text-[#54204E] font-medium leading-tight">{getEmptyMessage()}</p>
            {radiusKm < 5 && onRadiusChange && (
              <button
                onClick={() => onRadiusChange(radiusKm === 1 ? 3 : 5)}
                className="mt-2.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#F5ECF9] text-[#6E2D62] hover:bg-[#EBDCF2] transition cursor-pointer"
              >
                Expand radius to {radiusKm === 1 ? "3 km" : "5 km"}
              </button>
            )}
          </div>
        ) : (
          filteredInsights.slice(0, 4).map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectInsight?.(item)}
              className="p-2 -mx-1.5 rounded-xl hover:bg-[#FDF7F9] transition-all cursor-pointer group border border-transparent hover:border-[#F0E4E9]"
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  {getCategoryIcon(item.category)}
                  <div className="min-w-0 flex-1">
                    {/* Title with Category / Source Badge */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="text-xs font-bold text-[#302139] group-hover:text-[#6E2D62] transition-colors truncate leading-tight">
                        {item.title}
                      </h4>
                      {item.sourceType === "NEWS" && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-purple-50 text-[#6E2D62] border border-purple-200 shrink-0">
                          News
                        </span>
                      )}
                      {item.sourceType === "COMMUNITY" && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-blue-50 text-[#2563EB] border border-blue-200 shrink-0">
                          Community
                        </span>
                      )}
                      {item.sourceType === "FACILITY" && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-50 text-[#059669] border border-emerald-200 shrink-0">
                          Safe Zone
                        </span>
                      )}
                      {item.sourceType === "TRANSIT" && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-fuchsia-50 text-[#8C4BB1] border border-fuchsia-200 shrink-0">
                          Transit
                        </span>
                      )}
                    </div>

                    {/* Location & Distance / Area Overlap */}
                    <p className="text-[11px] text-[#817180] truncate mt-0.5">
                      {item.location} •{" "}
                      {item.areaOverlap ? (
                        <span className="text-[#8C4BB1] font-semibold">Area overlap</span>
                      ) : (
                        <span className="font-semibold text-[#54204E]">{item.distance}</span>
                      )}
                    </p>

                    {/* Factual Subtitle / Hours */}
                    <p className="text-[10px] text-[#A69AA5] truncate mt-0.5">
                      {item.operatingHours
                        ? `Hours: ${item.operatingHours}`
                        : item.incidentDate
                          ? `Occurred: ${new Date(item.incidentDate).toLocaleDateString()}`
                          : item.timeAgo}
                    </p>
                  </div>
                </div>

                {/* Right Badge */}
                <span
                  className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 uppercase tracking-tight whitespace-nowrap ${getBadgeStyle(
                    item.badgeVariant,
                  )}`}
                >
                  {item.severity}
                </span>
              </div>

              {/* Action Buttons on Hover */}
              <div className="flex items-center gap-2 mt-1.5 pt-1.5 border-t border-[#F0E4E9]/50 text-[10px] text-[#8C4BB1]">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectInsight?.(item);
                  }}
                  className="font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <MapPin className="h-2.5 w-2.5" />
                  <span>Show on map</span>
                </button>

                {item.sourceUrl && (
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="font-semibold text-[#6E2D62] hover:underline flex items-center gap-1 ml-auto"
                  >
                    <span>Read source</span>
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}

                {item.canRoute && onGetDirections && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onGetDirections(item.location, item.coordinates || undefined);
                    }}
                    className="font-semibold text-[#26B875] hover:underline flex items-center gap-1 ml-auto cursor-pointer"
                  >
                    <Navigation className="h-2.5 w-2.5" />
                    <span>Directions</span>
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Info Strip */}
      <div className="pt-2.5 mt-2 border-t border-[#F0E4E9] flex items-center justify-between text-[10px] text-[#817180]">
        <span>
          Showing top {Math.min(4, filteredInsights.length)} of {counts.all} nearby points
        </span>
        <button
          onClick={() => {
            if (onViewAll) onViewAll();
          }}
          className="font-semibold text-[#6E2D62] hover:underline cursor-pointer"
        >
          View Full List →
        </button>
      </div>
    </div>
  );
};
