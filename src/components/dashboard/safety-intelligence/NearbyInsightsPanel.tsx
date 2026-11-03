import React, { useState } from "react";
import { AlertTriangle, Lightbulb, Bus, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import type { NearbyInsight } from "@/lib/safety-intelligence.server";

interface NearbyInsightsPanelProps {
  insights: NearbyInsight[];
  onSelectInsight?: (insight: NearbyInsight) => void;
  onViewAll?: () => void;
}

export type InsightCategoryFilter = "all" | "incident" | "safe_zone" | "transport" | "lighting";

export const NearbyInsightsPanel: React.FC<NearbyInsightsPanelProps> = ({
  insights,
  onSelectInsight,
  onViewAll,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<InsightCategoryFilter>("all");

  const filteredInsights = insights.filter((item) => {
    if (selectedFilter === "all") return true;
    return item.category === selectedFilter;
  });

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

  const getBadgeStyle = (variant: NearbyInsight["badgeVariant"], severity: string) => {
    switch (variant) {
      case "red":
        return "bg-[#FDECEE] text-[#F35B63] border border-[#FAD4D8]";
      case "amber":
        return "bg-[#FEF7EA] text-[#D97706] border border-[#FDE68A]";
      case "purple":
        return "bg-[#E8F8F0] text-[#26B875] border border-[#D1F2E2]";
      case "green":
      default:
        return "bg-[#E8F8F0] text-[#26B875] border border-[#D1F2E2]";
    }
  };

  const filterTabs = [
    { id: "all", label: "All" },
    { id: "incident", label: "Incidents" },
    { id: "safe_zone", label: "Safe Zones" },
    { id: "transport", label: "Transport" },
    { id: "lighting", label: "Lighting" },
  ];

  return (
    <div className="bg-[#FFFEFD] rounded-[22px] border border-[#F0E4E9] p-5 shadow-[0_4px_20px_-4px_rgba(110,45,98,0.05)] flex flex-col justify-between h-full transition-all hover:shadow-[0_8px_25px_-4px_rgba(110,45,98,0.08)]">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between">
          <h3 className="font-serif font-bold text-[#54204E] text-[15px] tracking-tight">
            Nearby Insights (1 km)
          </h3>
          <button
            onClick={() => {
              if (onViewAll) onViewAll();
              else toast.info("Opening full archive of nearby community insights");
            }}
            className="text-xs font-semibold text-[#8C4BB1] hover:text-[#6E2D62] transition-colors cursor-pointer"
          >
            View All
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 mt-3 scrollbar-none">
          {filterTabs.map((tab) => {
            const isActive = selectedFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedFilter(tab.id as InsightCategoryFilter)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-[#6E2D62] text-white shadow-xs"
                    : "bg-white text-[#6E2D62] border border-[#F0E4E9] hover:bg-[#FDF4F7]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Insights List */}
      <div className="space-y-3 mt-3">
        {filteredInsights.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#817180]">
            No reports in this category within 1 km.
          </div>
        ) : (
          filteredInsights.slice(0, 4).map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectInsight?.(item)}
              className="flex items-start justify-between gap-3 p-1.5 -mx-1.5 rounded-xl hover:bg-[#FDF7F9] transition-colors cursor-pointer group"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {getCategoryIcon(item.category)}
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-[#302139] group-hover:text-[#6E2D62] transition-colors truncate leading-tight">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-[#817180] truncate mt-0.5">{item.location}</p>
                  <p className="text-[10px] text-[#817180] font-medium mt-0.5">
                    {item.distance} • {item.timeAgo}
                  </p>
                </div>
              </div>

              {/* Badge on Right */}
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 uppercase tracking-tight whitespace-nowrap ${getBadgeStyle(
                  item.badgeVariant,
                  item.severity,
                )}`}
              >
                {item.severity}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
