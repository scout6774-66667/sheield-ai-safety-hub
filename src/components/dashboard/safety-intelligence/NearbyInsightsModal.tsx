import React, { useState, useEffect, useMemo } from "react";
import {
  X,
  Search,
  AlertTriangle,
  Lightbulb,
  Bus,
  ShieldCheck,
  ExternalLink,
  MapPin,
  Clock,
  Phone,
  Navigation,
  Shield,
  Layers,
} from "lucide-react";
import type { NearbyInsight } from "@/lib/safety-intelligence-types";
import type { InsightCategoryFilter } from "./NearbyInsightsPanel";

interface NearbyInsightsModalProps {
  isOpen: boolean;
  onClose: () => void;
  insights: NearbyInsight[];
  locationName: string;
  radiusKm: number;
  initialCategory?: InsightCategoryFilter;
  onRadiusChange: (radius: 1 | 3 | 5) => void;
  onSelectInsight: (insight: NearbyInsight) => void;
  onGetDirections?: (destination: string, coords?: { lat: number; lng: number }) => void;
  sourceHealth?: {
    community: "available" | "unavailable" | "partial";
    news: "available" | "unavailable" | "partial";
    safeZones: "available" | "unavailable" | "partial";
    transit: "available" | "unavailable" | "partial";
  };
}

export const NearbyInsightsModal: React.FC<NearbyInsightsModalProps> = ({
  isOpen,
  onClose,
  insights,
  locationName,
  radiusKm,
  initialCategory = "all",
  onRadiusChange,
  onSelectInsight,
  onGetDirections,
  sourceHealth,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<InsightCategoryFilter>(initialCategory);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (isOpen && initialCategory) {
      setSelectedFilter(initialCategory);
    }
  }, [isOpen, initialCategory]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const isIncidentsUnavailable =
    sourceHealth?.community === "unavailable" && sourceHealth?.news === "unavailable";
  const isSafeZonesUnavailable = sourceHealth?.safeZones === "unavailable";
  const isTransportUnavailable = sourceHealth?.transit === "unavailable";
  const isLightingUnavailable = sourceHealth?.community === "unavailable";

  const counts = useMemo(() => {
    return {
      all: insights.length,
      incident: isIncidentsUnavailable
        ? "—"
        : insights.filter((i) => i.category === "incident").length,
      safe_zone: isSafeZonesUnavailable
        ? "—"
        : insights.filter((i) => i.category === "safe_zone").length,
      transport: isTransportUnavailable
        ? "—"
        : insights.filter((i) => i.category === "transport").length,
      lighting: isLightingUnavailable
        ? "—"
        : insights.filter((i) => i.category === "lighting").length,
    };
  }, [
    insights,
    isIncidentsUnavailable,
    isSafeZonesUnavailable,
    isTransportUnavailable,
    isLightingUnavailable,
  ]);

  const filteredInsights = useMemo(() => {
    return insights.filter((item) => {
      if (selectedFilter !== "all" && item.category !== selectedFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        (item.facilityType && item.facilityType.toLowerCase().includes(q)) ||
        (item.sourceName && item.sourceName.toLowerCase().includes(q))
      );
    });
  }, [insights, selectedFilter, searchQuery]);

  if (!isOpen) return null;

  const getCategoryIcon = (category: NearbyInsight["category"]) => {
    switch (category) {
      case "incident":
        return (
          <div className="h-9 w-9 rounded-xl bg-[#FDECEE] text-[#F35B63] flex items-center justify-center shrink-0">
            <AlertTriangle className="h-4.5 w-4.5" strokeWidth={2.2} />
          </div>
        );
      case "lighting":
        return (
          <div className="h-9 w-9 rounded-xl bg-[#FEF7EA] text-[#F5B83D] flex items-center justify-center shrink-0">
            <Lightbulb className="h-4.5 w-4.5" strokeWidth={2.2} />
          </div>
        );
      case "transport":
        return (
          <div className="h-9 w-9 rounded-xl bg-[#F5ECF9] text-[#8C4BB1] flex items-center justify-center shrink-0">
            <Bus className="h-4.5 w-4.5" strokeWidth={2.2} />
          </div>
        );
      case "safe_zone":
        return (
          <div className="h-9 w-9 rounded-xl bg-[#E8F8F0] text-[#26B875] flex items-center justify-center shrink-0">
            <ShieldCheck className="h-4.5 w-4.5" strokeWidth={2.2} />
          </div>
        );
      default:
        return (
          <div className="h-9 w-9 rounded-xl bg-[#F5ECF9] text-[#8C4BB1] flex items-center justify-center shrink-0">
            <AlertTriangle className="h-4.5 w-4.5" strokeWidth={2.2} />
          </div>
        );
    }
  };

  const filterTabs = [
    { id: "all", label: "All", count: counts.all },
    { id: "incident", label: "Incidents", count: counts.incident },
    { id: "safe_zone", label: "Safe Zones", count: counts.safe_zone },
    { id: "transport", label: "Transport", count: counts.transport },
    { id: "lighting", label: "Lighting", count: counts.lighting },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-[#F0E4E9] shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="nearby-insights-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#F0E4E9] flex items-center justify-between shrink-0 bg-[#FFFEFD]">
          <div>
            <div className="flex items-center gap-2">
              <h2
                id="nearby-insights-modal-title"
                className="font-serif font-bold text-lg text-[#54204E]"
              >
                All Nearby Safety Insights
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F5ECF9] text-[#6E2D62] border border-[#E9D5FF]">
                {radiusKm} km radius
              </span>
            </div>
            <p className="text-xs text-[#817180] mt-0.5">
              Search centre: <span className="font-semibold text-[#54204E]">{locationName}</span> •{" "}
              {counts.all} total points found
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 rounded-full text-[#817180] hover:text-[#54204E] hover:bg-[#FDF4F7] transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Toolbar: Category Filters, Search Input & Radius Selector */}
        <div className="px-6 py-3 border-b border-[#F0E4E9] bg-[#FAF8F9] flex flex-wrap items-center justify-between gap-3 shrink-0">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {filterTabs.map((tab) => {
              const isActive = selectedFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedFilter(tab.id as InsightCategoryFilter)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? "bg-[#6E2D62] text-white shadow-xs"
                      : "bg-white text-[#6E2D62] border border-[#F0E4E9] hover:bg-[#FDF4F7]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      isActive ? "bg-white/25 text-white" : "bg-[#F8EBF0] text-[#6E2D62]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Box & Radius Pills */}
          <div className="flex items-center gap-2.5 ml-auto">
            {/* Search Input */}
            <div className="relative">
              <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#817180]" />
              <input
                type="text"
                placeholder="Search by keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1 rounded-full text-xs bg-white border border-[#F0E4E9] text-[#54204E] placeholder:text-[#A69AA5] focus:outline-none focus:ring-1 focus:ring-[#6E2D62] w-40 sm:w-48"
              />
            </div>

            {/* Radius Switcher */}
            <div className="inline-flex rounded-full p-0.5 bg-white border border-[#F0E4E9]">
              {([1, 3, 5] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => onRadiusChange(r)}
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    radiusKm === r
                      ? "bg-[#6E2D62] text-white shadow-xs"
                      : "text-[#6E2D62] hover:bg-[#FDF4F7]"
                  }`}
                >
                  {r} km
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3.5 bg-white">
          {filteredInsights.length === 0 ? (
            <div className="py-16 text-center">
              <div className="h-12 w-12 mx-auto rounded-full bg-[#F5ECF9] text-[#6E2D62] flex items-center justify-center mb-3">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-sm text-[#54204E]">No matching items found</h3>
              <p className="text-xs text-[#817180] mt-1 max-w-md mx-auto">
                No {selectedFilter !== "all" ? selectedFilter.replace("_", " ") : "nearby"} points
                found within {radiusKm} km
                {searchQuery ? ` matching "${searchQuery}"` : ""}. Try expanding your search radius
                or switching category filters.
              </p>
              {radiusKm < 5 && (
                <button
                  onClick={() => onRadiusChange(radiusKm === 1 ? 3 : 5)}
                  className="mt-4 px-4 py-1.5 rounded-full text-xs font-semibold bg-[#6E2D62] text-white hover:bg-[#54204E] transition cursor-pointer"
                >
                  Expand radius to {radiusKm === 1 ? "3 km" : "5 km"}
                </button>
              )}
            </div>
          ) : (
            filteredInsights.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-[#F0E4E9] bg-[#FFFEFD] hover:bg-[#FDF7F9] transition-all flex flex-col md:flex-row md:items-start justify-between gap-4 group"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  {getCategoryIcon(item.category)}
                  <div className="min-w-0 space-y-1 flex-1">
                    {/* Header Row: Title & Source Badge */}
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-[#302139] group-hover:text-[#6E2D62] transition-colors">
                        {item.title}
                      </h4>

                      {/* Source attribution pill */}
                      {item.sourceType === "NEWS" && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-[#6E2D62] border border-purple-200">
                          News • {item.sourceName || "Press"}
                        </span>
                      )}
                      {item.sourceType === "COMMUNITY" && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
                          Community Report • {item.verificationStatus}
                        </span>
                      )}
                      {item.sourceType === "FACILITY" && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-[#059669] border border-emerald-200">
                          Verified Safe Zone • {item.facilityType || "Facility"}
                        </span>
                      )}
                      {item.sourceType === "TRANSIT" && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-fuchsia-50 text-[#8C4BB1] border border-fuchsia-200">
                          Transit Node • {item.facilityType || "Station"}
                        </span>
                      )}
                    </div>

                    {/* Location & Distance */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#817180]">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#A69AA5]" />
                        {item.location}
                      </span>
                      <span>•</span>
                      {item.areaOverlap ? (
                        <span className="text-[#8C4BB1] font-semibold">
                          Reported area overlaps search area (~{item.distance})
                        </span>
                      ) : (
                        <span className="font-semibold text-[#54204E]">
                          {item.distance} (straight-line)
                        </span>
                      )}
                    </div>

                    {/* Operational / Date Info */}
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#A69AA5]">
                      {item.operatingHours && (
                        <span className="flex items-center gap-1 text-[#26B875] font-semibold">
                          <Clock className="h-3 w-3" />
                          Hours: {item.operatingHours}
                        </span>
                      )}
                      {item.contactPhone && (
                        <a
                          href={`tel:${item.contactPhone}`}
                          className="flex items-center gap-1 text-[#2563EB] hover:underline"
                        >
                          <Phone className="h-3 w-3" />
                          {item.contactPhone}
                        </a>
                      )}
                      {item.incidentDate && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Incident occurred: {new Date(item.incidentDate).toLocaleDateString()}
                        </span>
                      )}
                      {!item.incidentDate && item.timeAgo && <span>{item.timeAgo}</span>}
                    </div>

                    {/* Description */}
                    {item.description && (
                      <p className="text-xs text-[#625361] mt-1 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Actions & Badge */}
                <div className="flex md:flex-col items-center md:items-end justify-between gap-2.5 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#F0E4E9]">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-tight whitespace-nowrap ${
                      item.badgeVariant === "red"
                        ? "bg-[#FDECEE] text-[#F35B63] border border-[#FAD4D8]"
                        : item.badgeVariant === "amber"
                          ? "bg-[#FEF7EA] text-[#D97706] border border-[#FDE68A]"
                          : item.badgeVariant === "purple"
                            ? "bg-[#F5ECF9] text-[#8C4BB1] border border-[#E9D5FF]"
                            : "bg-[#E8F8F0] text-[#26B875] border border-[#D1F2E2]"
                    }`}
                  >
                    {item.severity}
                  </span>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-1.5">
                    {item.coordinates || (item.bbox && item.bbox.length === 4) ? (
                      <button
                        onClick={() => {
                          onClose();
                          onSelectInsight(item);
                        }}
                        className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#6E2D62] text-white hover:bg-[#54204E] transition cursor-pointer flex items-center gap-1"
                      >
                        <MapPin className="h-3 w-3" />
                        <span>Show on Map</span>
                      </button>
                    ) : (
                      <span
                        className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-400 flex items-center gap-1 cursor-not-allowed"
                        title="Specific map coordinates unavailable for this broad report"
                      >
                        <MapPin className="h-3 w-3" />
                        <span>Location approximate</span>
                      </span>
                    )}

                    {item.sourceUrl && (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-full text-xs font-semibold border border-[#F0E4E9] bg-white text-[#6E2D62] hover:bg-[#FDF4F7] transition inline-flex items-center gap-1"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>Source</span>
                      </a>
                    )}

                    {item.canRoute && onGetDirections && (
                      <button
                        onClick={() => {
                          onClose();
                          onGetDirections(item.location, item.coordinates || undefined);
                        }}
                        className="px-2.5 py-1 rounded-full text-xs font-semibold border border-[#F0E4E9] bg-white text-[#26B875] hover:bg-[#E8F8F0] transition inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Navigation className="h-3 w-3" />
                        <span>Directions</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-[#F0E4E9] bg-[#FAF8F9] flex items-center justify-between text-xs text-[#817180] shrink-0">
          <span>
            Showing {filteredInsights.length} of {counts.all} items within {radiusKm} km
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-full text-xs font-semibold border border-[#F0E4E9] bg-white text-[#54204E] hover:bg-[#FDF4F7] transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
