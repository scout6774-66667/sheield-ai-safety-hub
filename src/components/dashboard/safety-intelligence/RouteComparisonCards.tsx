import React from "react";
import {
  Route as RouteIcon,
  Clock,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
  MapPin,
  CheckCircle2,
  Info,
  ChevronRight,
  Flame,
} from "lucide-react";
import type { RouteOption } from "@/lib/safety-intelligence.server";
import type { MatchedRouteIncident } from "@/lib/route-incident-matcher.service";

interface RouteComparisonCardsProps {
  routes: RouteOption[];
  activeRouteId?: string;
  onSelectRoute?: (routeId: string) => void;
  onSelectIncident?: (incidentId: string) => void;
  selectedIncidentId?: string | null;
  tradeoffExplanation?: string;
  incidentServiceStatus?: "ok" | "empty" | "error";
  incidentServiceNotice?: string;
}

export const RouteComparisonCards: React.FC<RouteComparisonCardsProps> = ({
  routes,
  activeRouteId = "fastest-baseline",
  onSelectRoute,
  onSelectIncident,
  selectedIncidentId,
  tradeoffExplanation,
  incidentServiceStatus = "ok",
  incidentServiceNotice,
}) => {
  const activeRoute = routes.find((r) => r.id === activeRouteId) || routes[0];

  const getBadgeStyle = (badgeLabel: RouteOption["badgeLabel"]) => {
    switch (badgeLabel) {
      case "Safest":
      case "Fewer reported incidents":
        return "bg-[#E8F8F0] text-[#26B875] border border-[#C6EFD9]";
      case "Fastest":
        return "bg-blue-50 text-blue-700 border border-blue-200";
      case "Moderate":
        return "bg-[#FEF7EA] text-[#D97706] border border-[#FDE68A]";
      case "Higher Risk":
        return "bg-[#FDECEE] text-[#F35B63] border border-[#FAD4D8]";
      case "Incident info unavailable":
        return "bg-amber-50 text-amber-800 border border-amber-200";
      case "Alternative":
      default:
        return "bg-gray-100 text-gray-700 border border-gray-200";
    }
  };

  const getRecBadgeStyle = (recBadge?: string) => {
    switch (recBadge) {
      case "Recommended":
        return "bg-purple-100 text-[#6E2D62] border border-purple-300 font-extrabold";
      case "Fewer Incidents":
        return "bg-emerald-100 text-emerald-800 border border-emerald-300 font-extrabold";
      case "Fastest Baseline":
        return "bg-blue-100 text-blue-800 border border-blue-300 font-bold";
      default:
        return "bg-gray-100 text-gray-700 border border-gray-200 font-medium";
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Header with Explainable Trade-off Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-serif font-bold text-[#54204E] text-[15px] tracking-tight">
              Route Alternatives &amp; Incident Comparison
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-[#6E2D62] border border-purple-200">
              {routes.length} Route{routes.length === 1 ? "" : "s"} Returned
            </span>
          </div>
          <p className="text-[11px] text-[#817180] mt-0.5">
            Transparent comparison of travel time, distance, and nearby verified safety news
            reports.
          </p>
        </div>

        {routes.length === 1 && (
          <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
            Alternatives unavailable from provider
          </span>
        )}
      </div>

      {/* Incident Service Unavailable Warning */}
      {incidentServiceStatus === "error" && (
        <div className="p-3 bg-amber-50/80 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Incident information unavailable:</strong>{" "}
            {incidentServiceNotice ||
              "Route advisories could not be assessed because news incident cross-matching is currently unavailable. Routes reflect navigation-based travel time only."}
          </div>
        </div>
      )}

      {/* 2. Route Cards Grid or Clean Empty State */}
      {routes.length === 0 ? (
        <div className="bg-[#FFFEFD] rounded-[22px] border border-[#F0E4E9] p-8 text-center space-y-3 shadow-xs">
          <div className="h-12 w-12 rounded-2xl bg-purple-50 text-[#6E2D62] flex items-center justify-center mx-auto border border-purple-200">
            <RouteIcon className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h4 className="font-serif font-bold text-sm text-[#54204E]">
              Plan a Journey Across West Bengal
            </h4>
            <p className="text-xs text-[#817180] max-w-md mx-auto leading-relaxed">
              Select an origin and destination above (or tap any regional corridor preset) and click{" "}
              <strong>Find Safe Routes</strong> to calculate real navigable paths with verified
              safety news advisories.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {routes.map((route) => {
            const isSelected = activeRoute?.id === route.id;
            const incidentCount = route.matchedIncidentsCount ?? 0;

            return (
              <div
                key={route.id}
                onClick={() => onSelectRoute?.(route.id)}
                className={`bg-[#FFFEFD] rounded-[22px] border p-4 shadow-[0_4px_20px_-4px_rgba(110,45,98,0.05)] flex flex-col justify-between transition-all cursor-pointer ${
                  isSelected
                    ? "border-[#6E2D62] ring-2 ring-[#6E2D62]/30 shadow-md bg-purple-50/20"
                    : "border-[#F0E4E9] hover:border-[#6E2D62]/40"
                }`}
              >
                <div className="space-y-3">
                  {/* Header: Title & Recommendation Badges */}
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="min-w-0">
                      <h4 className="font-serif font-bold text-[#54204E] text-xs truncate">
                        {route.title}
                      </h4>
                      {route.recommendationBadge && (
                        <span
                          className={`inline-block text-[9px] px-2 py-0.2 rounded-full uppercase tracking-tight mt-1 border ${getRecBadgeStyle(
                            route.recommendationBadge,
                          )}`}
                        >
                          {route.recommendationBadge}
                        </span>
                      )}
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tight shrink-0 border ${getBadgeStyle(
                        route.badgeLabel,
                      )}`}
                    >
                      {route.badgeLabel}
                    </span>
                  </div>

                  {/* Primary Metrics: Duration, Delta, Distance */}
                  <div className="bg-[#FAF5F2] rounded-xl p-2.5 border border-[#F0E4E9] space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-[#302139]">
                        <Clock className="h-3.5 w-3.5 text-[#6E2D62] shrink-0" />
                        <span>{route.duration}</span>
                      </div>
                      <span className="text-[10px] font-semibold text-gray-500">
                        {route.timeDeltaFormatted || "Fastest baseline"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-semibold text-gray-700">
                        <RouteIcon className="h-3.5 w-3.5 text-[#8C4BB1] shrink-0" />
                        <span>{route.distance}</span>
                      </div>
                      {route.distanceDeltaFormatted && (
                        <span className="text-[10px] text-gray-400">
                          {route.distanceDeltaFormatted}
                        </span>
                      )}
                    </div>

                    {/* Incident Count Badge */}
                    <div className="pt-1.5 border-t border-gray-200/60 flex items-center justify-between text-xs">
                      <span className="text-[11px] font-semibold text-gray-600">
                        Nearby Reports:
                      </span>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          incidentServiceStatus === "error"
                            ? "bg-amber-50 text-amber-800 border border-amber-200"
                            : incidentCount === 0
                              ? (route.historicalIncidentsCount ?? 0) > 0
                                ? "bg-purple-50 text-[#6E2D62] border border-purple-200"
                                : "bg-gray-100 text-gray-700 border border-gray-200"
                              : incidentCount <= 2
                                ? "bg-[#FEF7EA] text-[#D97706] border border-[#FDE68A]"
                                : "bg-[#FDECEE] text-[#F35B63] border border-[#FAD4D8]"
                        }`}
                      >
                        {incidentServiceStatus === "error"
                          ? "Incident information unavailable"
                          : incidentCount === 0
                            ? (route.historicalIncidentsCount ?? 0) > 0
                              ? `0 Recent (${route.historicalIncidentsCount} Historical)`
                              : "No matching reports found"
                            : (route.historicalIncidentsCount ?? 0) > 0
                              ? `${incidentCount} Recent (${route.historicalIncidentsCount} Hist)`
                              : `${incidentCount} Reported`}
                      </span>
                    </div>
                  </div>

                  {/* Explainable Trade-off Factor */}
                  {route.recommendationReason && (
                    <p className="text-[11px] text-[#54204E] font-medium leading-snug">
                      {route.recommendationReason}
                    </p>
                  )}
                </div>

                {/* Action Button: Select Route */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectRoute?.(route.id);
                  }}
                  className={`w-full mt-3 pt-2.5 border-t border-[#F0E4E9] text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                    isSelected
                      ? "text-[#6E2D62] underline font-extrabold"
                      : "text-[#8C4BB1] hover:text-[#6E2D62]"
                  }`}
                >
                  <span>{isSelected ? "Active Route on Map" : "Select This Route"}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. Matched Incident Advisories List for Active Route */}
      <div className="bg-[#FFFEFD] rounded-[22px] border border-[#F0E4E9] p-4 shadow-[0_4px_20px_-4px_rgba(110,45,98,0.05)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0E4E9] pb-2.5">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-purple-50 text-[#6E2D62] flex items-center justify-center border border-purple-200">
              <AlertTriangle className="h-3.5 w-3.5" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-xs text-[#54204E]">
                Safety News Advisories Along Selected Route ({activeRoute?.title})
              </h4>
              <p className="text-[10px] text-[#817180]">
                {activeRoute?.advisorySummary ||
                  "Review nearby reported incidents and verified press sources."}
              </p>
            </div>
          </div>

          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-[#6E2D62] border border-purple-200">
            {activeRoute?.matchedAdvisories?.length ?? 0} Matched Along Corridor
          </span>
        </div>

        {/* If no incidents matched this route */}
        {!activeRoute?.matchedAdvisories || activeRoute.matchedAdvisories.length === 0 ? (
          <div className="p-4 bg-[#E8F8F0]/40 rounded-xl border border-[#C6EFD9] text-xs text-gray-700 flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-[#26B875] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#26B875]">
                No Verified Incidents Matched Along This Route Corridor
              </p>
              <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">
                None of the verified safety reports within the 90-day window fell within the
                corridor buffer of this route.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {activeRoute.matchedAdvisories.map((adv) => {
              const isFocused = selectedIncidentId === adv.incidentId;
              return (
                <div
                  key={adv.incidentId}
                  className={`p-3 rounded-xl border text-xs transition-all space-y-2 ${
                    isFocused
                      ? "bg-purple-50/70 border-[#6E2D62] ring-1 ring-[#6E2D62]"
                      : "bg-[#FAF5F2] border-[#F0E4E9] hover:border-[#6E2D62]/40"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-purple-100 text-[#6E2D62] border border-purple-200">
                        {adv.categoryLabel}
                      </span>
                      {adv.isHistorical && (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-blue-100 text-blue-800 border border-blue-200">
                          Historical Context
                        </span>
                      )}
                      <span className="px-1.5 py-0.2 rounded-md text-[9px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        {adv.proximityDescription}
                      </span>
                    </div>

                    <span className="text-[10px] text-gray-400">
                      {adv.incidentDateStart
                        ? `Occurred: ${new Date(adv.incidentDateStart).toLocaleDateString()}`
                        : `Pub: ${new Date(adv.articlePublishedAt).toLocaleDateString()}`}
                    </span>
                  </div>

                  <p className="font-medium text-gray-800 text-[11px] leading-relaxed">
                    {adv.summary}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-200/60 text-[10px]">
                    <div className="flex items-center gap-2 text-gray-500">
                      <span className="font-semibold text-gray-700">
                        Source: {adv.primarySourceName}
                      </span>
                      <a
                        href={adv.primarySourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#6E2D62] hover:underline flex items-center gap-0.5 font-bold"
                      >
                        <span>Original Article</span>
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectIncident?.(adv.incidentId)}
                      className="font-bold text-[#6E2D62] hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      <MapPin className="h-3 w-3" />
                      <span>Focus on Map</span>
                    </button>
                  </div>

                  <div className="text-[9px] text-gray-400 italic">{adv.reviewStatusNote}</div>
                </div>
              );
            })}
          </div>
        )}

        {/* Explainability & Incomplete Coverage Disclosure */}
        <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-200 text-[10px] text-gray-500 flex items-start gap-2 leading-relaxed">
          <Info className="h-3.5 w-3.5 text-[#6E2D62] shrink-0 mt-0.5" />
          <span>
            <strong>Explainable Advisory System Notice:</strong> Route comparisons evaluate
            provider-estimated travel time, route distance, and proximity to administrator-reviewed
            news incidents. This is a deterministic rule-based tool and does not calculate crime
            probability, model predictive risks, or guarantee personal safety. News coverage is
            inherently incomplete; the absence of reports along a path does not establish zero risk.
          </span>
        </div>
      </div>
    </div>
  );
};
