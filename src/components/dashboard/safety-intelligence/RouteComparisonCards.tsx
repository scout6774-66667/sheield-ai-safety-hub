import React from "react";
import { Route as RouteIcon, Clock, ArrowRight } from "lucide-react";
import { SafetyScoreGauge } from "./SafetyScoreGauge";
import type { RouteOption } from "@/lib/safety-intelligence.server";

interface RouteComparisonCardsProps {
  routes: RouteOption[];
  activeRouteId?: string;
  onSelectRoute?: (routeId: string) => void;
}

export const RouteComparisonCards: React.FC<RouteComparisonCardsProps> = ({
  routes,
  activeRouteId = "recommended-safest",
  onSelectRoute,
}) => {
  const getBadgeStyle = (badgeVariant: RouteOption["badgeVariant"]) => {
    switch (badgeVariant) {
      case "green":
        return "bg-[#E8F8F0] text-[#26B875] border border-[#C6EFD9]";
      case "amber":
        return "bg-[#FEF7EA] text-[#D97706] border border-[#FDE68A]";
      case "red":
        return "bg-[#FDECEE] text-[#F35B63] border border-[#FAD4D8]";
    }
  };

  const getBulletColor = (badgeVariant: RouteOption["badgeVariant"]) => {
    switch (badgeVariant) {
      case "green":
        return "bg-[#26B875]";
      case "amber":
        return "bg-[#F5B83D]";
      case "red":
        return "bg-[#F35B63]";
    }
  };

  return (
    <div className="space-y-3">
      <h3 className="font-serif font-bold text-[#54204E] text-[15px] tracking-tight">
        Route Comparison
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {routes.map((route) => {
          const isSelected = activeRouteId === route.id;
          return (
            <div
              key={route.id}
              className={`bg-[#FFFEFD] rounded-[22px] border p-4 shadow-[0_4px_20px_-4px_rgba(110,45,98,0.05)] flex flex-col justify-between transition-all ${
                isSelected
                  ? "border-[#6E2D62] ring-1 ring-[#6E2D62]/30 shadow-md"
                  : "border-[#F0E4E9] hover:border-[#6E2D62]/40"
              }`}
            >
              <div>
                {/* Header: Title & Badge */}
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-serif font-bold text-[#54204E] text-xs truncate">
                    {route.title}
                  </h4>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tight shrink-0 ${getBadgeStyle(
                      route.badgeVariant,
                    )}`}
                  >
                    {route.badgeLabel}
                  </span>
                </div>

                {/* Score & Metrics Row */}
                <div className="flex items-center gap-3.5 my-3">
                  <SafetyScoreGauge
                    score={route.score}
                    size={52}
                    strokeWidth={5}
                    variant={route.badgeVariant}
                  />

                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#302139]">
                      <RouteIcon className="h-3.5 w-3.5 text-[#8C4BB1] shrink-0" />
                      <span>{route.distance}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#302139]">
                      <Clock className="h-3.5 w-3.5 text-[#8C4BB1] shrink-0" />
                      <span>{route.duration}</span>
                    </div>
                  </div>
                </div>

                {/* Factors List */}
                <div className="space-y-1.5 my-2">
                  {route.factors.map((factor, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-[11px] text-[#302139]">
                      <span
                        className={`h-1.5 w-1.5 rounded-full shrink-0 ${getBulletColor(
                          route.badgeVariant,
                        )}`}
                      />
                      <span className="truncate">{factor}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button: View on Map */}
              <button
                type="button"
                onClick={() => onSelectRoute?.(route.id)}
                className={`w-full mt-3 pt-2.5 border-t border-[#F0E4E9] text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  isSelected ? "text-[#6E2D62] underline" : "text-[#8C4BB1] hover:text-[#6E2D62]"
                }`}
              >
                <span>{isSelected ? "Active on Map" : "View on Map"}</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
