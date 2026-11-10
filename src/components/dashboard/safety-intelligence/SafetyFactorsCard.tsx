import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  BarChart3,
  Users,
  Lightbulb,
  Bus,
  Cloud,
  X,
  Info,
  Route,
  Loader2,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Compass,
  ArrowRight,
} from "lucide-react";
import type {
  ActiveJourneyResult,
  CurrentConditionData,
  RouteOption,
} from "@/lib/safety-intelligence-types";
import {
  evaluateRouteCorridorFactors,
  type RouteCorridorAssessment,
  type RouteCorridorFactorItem,
} from "@/lib/route-corridor-factors";

interface SafetyFactorsCardProps {
  journey?: ActiveJourneyResult | null;
  activeRouteId?: string;
  environmentalConditions?: CurrentConditionData;
  isLoading?: boolean;
  isStale?: boolean;
  routeError?: string | null;
  onSelectIncident?: (incidentId: string) => void;
  onViewDetails?: () => void;
}

export const SafetyFactorsCard: React.FC<SafetyFactorsCardProps> = ({
  journey,
  activeRouteId,
  environmentalConditions,
  isLoading = false,
  isStale = false,
  routeError = null,
  onSelectIncident,
  onViewDetails,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const viewDetailsButtonRef = useRef<HTMLButtonElement>(null);

  // Focus restoration when modal closes
  useEffect(() => {
    if (!modalOpen && viewDetailsButtonRef.current) {
      viewDetailsButtonRef.current.focus();
    }
  }, [modalOpen]);

  // Keyboard Escape listener for accessible dialog
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && modalOpen) {
        setModalOpen(false);
      }
    };
    if (modalOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [modalOpen]);

  // Identify currently active route alternative
  const activeRoute: RouteOption | null = useMemo(() => {
    if (!journey || !journey.routes || journey.routes.length === 0) return null;
    if (activeRouteId) {
      const match = journey.routes.find((r) => r.id === activeRouteId);
      if (match) return match;
    }
    return journey.routes[0];
  }, [journey, activeRouteId]);

  // Evaluate route corridor factors deterministically
  const assessment: RouteCorridorAssessment | null = useMemo(() => {
    if (!journey || !activeRoute) return null;
    return evaluateRouteCorridorFactors({
      route: activeRoute,
      journey,
      environmentalConditions,
    });
  }, [journey, activeRoute, environmentalConditions]);

  const getFactorIcon = (factorId: RouteCorridorFactorItem["id"]) => {
    switch (factorId) {
      case "historical_crime":
        return <BarChart3 className="h-4 w-4 text-[#6E2D62]" />;
      case "corridor_incidents":
        return <Users className="h-4 w-4 text-[#6E2D62]" />;
      case "lighting_infra":
        return <Lightbulb className="h-4 w-4 text-[#6E2D62]" />;
      case "transport_access":
        return <Bus className="h-4 w-4 text-[#6E2D62]" />;
      case "current_conditions":
        return <Cloud className="h-4 w-4 text-[#6E2D62]" />;
      default:
        return <BarChart3 className="h-4 w-4 text-[#6E2D62]" />;
    }
  };

  const getBadgeStyle = (variant: RouteCorridorFactorItem["badgeVariant"]) => {
    switch (variant) {
      case "green":
        return "bg-[#E8F8F0] text-[#26B875] border-[#C8F0DC]";
      case "amber":
        return "bg-[#FEF7EA] text-[#D97706] border-[#FDE68A]";
      case "purple":
        return "bg-[#F8EBF0] text-[#6E2D62] border-[#E8D4E0]";
      case "gray":
      default:
        return "bg-[#FAF5F2] text-[#817180] border-[#F0E4E9]";
    }
  };

  const handleOpenDetails = () => {
    if (onViewDetails) {
      onViewDetails();
    } else {
      setModalOpen(true);
    }
  };

  return (
    <>
      <div className="bg-[#FFFEFD] rounded-[22px] border border-[#F0E4E9] p-6 shadow-[0_4px_20px_-4px_rgba(110,45,98,0.05)] transition-all hover:shadow-[0_8px_25px_-4px_rgba(110,45,98,0.08)]">
        {/* Header - Aligned at top with wrap support on mobile */}
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="space-y-1">
            <h3 className="font-serif font-bold text-[#54204E] text-[15px] tracking-tight">
              Factors Affecting Safety Score
            </h3>
            {assessment && (
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-semibold text-[#6E2D62] bg-[#F8EBF0] px-2 py-0.5 rounded-full border border-[#E8D4E0]">
                  {assessment.routeTitle}
                </span>
                <span className="text-[10px] text-[#817180] font-medium">
                  {assessment.distanceFormatted} • {assessment.durationFormatted}
                </span>
                {isStale && (
                  <span className="text-[9px] font-bold text-[#D97706] bg-[#FEF7EA] px-1.5 py-0.2 rounded border border-[#FDE68A]">
                    Updating...
                  </span>
                )}
              </div>
            )}
          </div>

          {assessment && (
            <button
              ref={viewDetailsButtonRef}
              onClick={handleOpenDetails}
              className="text-xs font-semibold text-[#8C4BB1] hover:text-[#6E2D62] transition-colors flex items-center gap-1 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#8C4BB1]/40 rounded-sm"
              aria-haspopup="dialog"
            >
              <span>View Details</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Content Body - Starts ~20px below header */}
        <div className="mt-5">
          {/* State 1: Loading Route Assessment */}
          {isLoading && (
            <div className="py-8 px-4 text-center space-y-3">
              <div className="flex items-center justify-center gap-2 text-[#8C4BB1]">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span className="text-xs font-semibold">Evaluating corridor safety factors...</span>
              </div>
              <p className="text-[11px] text-[#817180] max-w-xs mx-auto">
                Analyzing road geometry, historical crime databases, and corridor incidents...
              </p>
            </div>
          )}

          {/* State 2: Route Error / Unreachable */}
          {!isLoading && routeError && (
            <div className="py-6 px-4 text-center space-y-2 bg-[#FEF7EA]/50 rounded-2xl border border-[#FDE68A]/60">
              <div className="h-9 w-9 mx-auto rounded-full bg-[#FEF7EA] text-[#D97706] flex items-center justify-center">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <h4 className="font-semibold text-xs text-[#302139]">
                Corridor Assessment Unavailable
              </h4>
              <p className="text-[11px] text-[#817180] max-w-xs mx-auto leading-relaxed">
                {routeError}
              </p>
            </div>
          )}

          {/* State 3: Empty State - Prompt user to select route */}
          {!isLoading && !routeError && (!journey || !activeRoute || !assessment) && (
            <div className="py-8 px-4 text-center space-y-2 bg-[#FAF5F2]/60 rounded-2xl border border-[#F0E4E9]/60">
              <div className="h-10 w-10 mx-auto rounded-full bg-[#F8EBF0] text-[#6E2D62] flex items-center justify-center">
                <Route className="h-5 w-5" />
              </div>
              <h4 className="font-semibold text-xs text-[#54204E]">
                Select a route to view its safety factors.
              </h4>
              <p className="text-[11px] text-[#817180] max-w-xs mx-auto leading-relaxed">
                Plan a journey above to evaluate historical crime, verified corridor incidents,
                infrastructure, and environmental conditions along your specific route.
              </p>
            </div>
          )}

          {/* State 4: Active Route Factors List */}
          {!isLoading && !routeError && assessment && (
            <div className="space-y-4">
              {assessment.factors.map((factor) => (
                <div
                  key={factor.id}
                  className="space-y-1.5 pb-3 border-b border-[#F0E4E9]/60 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-start justify-between gap-3 text-xs">
                    {/* Left Icon + Factor Name + Short Explanation */}
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <div className="w-5 shrink-0 pt-0.5 flex items-center justify-center">
                        {getFactorIcon(factor.id)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-[#302139] leading-tight">
                            {factor.label}
                          </span>
                          <span
                            className={`text-[9px] font-semibold px-1.5 py-0.2 rounded-full border ${getBadgeStyle(
                              factor.badgeVariant,
                            )}`}
                          >
                            {factor.badgeLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#817180] leading-snug mt-0.5">
                          {factor.explanation}
                        </p>
                      </div>
                    </div>

                    {/* Right-aligned Factual Value */}
                    <div className="text-right shrink-0 min-w-[85px] pt-0.5">
                      <span className="font-bold text-xs text-[#302139] block">
                        {factor.valueDisplay}
                      </span>
                      <span className="text-[9px] text-[#A69AA5] block mt-0.5">
                        {factor.sourcePeriod.split("•")[0]?.trim().slice(0, 24)}
                      </span>
                    </div>
                  </div>

                  {/* Progress bar directly below row ONLY when genuine normalized score exists */}
                  {typeof factor.normalizedScore === "number" && (
                    <div className="h-1.5 w-full bg-[#FAF0F3] rounded-full overflow-hidden mt-1">
                      <div
                        className="h-full rounded-full bg-[#6E2D62] transition-all duration-700 ease-out"
                        style={{ width: `${Math.min(100, Math.max(0, factor.normalizedScore))}%` }}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Accessible View Details Modal / Dossier */}
      {modalOpen && assessment && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="safety-factors-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-fade-in"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl p-6 max-w-lg w-full border border-[#F0E4E9] shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-[#F0E4E9] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#F8EBF0] text-[#6E2D62] rounded-xl shrink-0">
                  <Compass className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E2D62] bg-[#F8EBF0] px-2 py-0.5 rounded-full border border-[#E8D4E0]">
                    Corridor Safety Dossier
                  </span>
                  <h4
                    id="safety-factors-modal-title"
                    className="font-serif font-bold text-lg text-[#54204E] mt-1"
                  >
                    {assessment.routeTitle} ({assessment.distanceFormatted})
                  </h4>
                </div>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Corridor Parameters Summary */}
            <div className="bg-[#FAF5F2] p-3 rounded-2xl border border-[#F0E4E9] grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-[#817180] text-[10px] uppercase font-semibold block">
                  Corridor Buffer
                </span>
                <span className="font-bold text-[#302139]">
                  {assessment.proximityThresholdMeters} meters
                </span>
              </div>
              <div>
                <span className="text-[#817180] text-[10px] uppercase font-semibold block">
                  Incident Time Window
                </span>
                <span className="font-bold text-[#302139]">
                  {assessment.incidentTimeWindowDays} days rolling
                </span>
              </div>
              <div>
                <span className="text-[#817180] text-[10px] uppercase font-semibold block">
                  Travel Mode
                </span>
                <span className="font-bold text-[#302139] capitalize">{assessment.travelMode}</span>
              </div>
              <div>
                <span className="text-[#817180] text-[10px] uppercase font-semibold block">
                  Jurisdictions Crossed
                </span>
                <span className="font-bold text-[#302139]">
                  {assessment.districtsTraversed.join(" & ")}
                </span>
              </div>
            </div>

            {/* Detailed Factor Breakdown */}
            <div className="space-y-3 text-xs">
              {assessment.factors.map((f) => (
                <div
                  key={f.id}
                  className="bg-[#FFFEFD] border border-[#F0E4E9] p-3.5 rounded-2xl space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getFactorIcon(f.id)}
                      <span className="font-bold text-[#302139]">{f.label}</span>
                    </div>
                    <span className="font-bold text-xs text-[#6E2D62]">{f.valueDisplay}</span>
                  </div>

                  <p className="text-[11px] text-[#817180] leading-relaxed">{f.explanation}</p>

                  <div className="text-[10px] text-[#817180] space-y-1 bg-[#FAF5F2] p-2.5 rounded-xl border border-[#F0E4E9]/60">
                    <div className="flex justify-between">
                      <span className="font-semibold">Source:</span>
                      <span className="text-right truncate max-w-[240px]">
                        {f.sourceAttribution}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold">Observation Period:</span>
                      <span className="text-right">{f.sourcePeriod}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold">Geographic Scope:</span>
                      <span className="text-right truncate max-w-[240px]">
                        {f.geographicCoverage}
                      </span>
                    </div>
                  </div>

                  {/* List Evidence Items if available */}
                  {f.evidenceItems && f.evidenceItems.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E2D62] block">
                        Matching Corridor Incidents ({f.evidenceItems.length})
                      </span>
                      <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                        {f.evidenceItems.map((item, idx) => (
                          <div
                            key={idx}
                            className="bg-[#FFFEFD] p-2 rounded-xl border border-[#F0E4E9] text-[11px] space-y-1"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-semibold text-[#302139] leading-snug">
                                {item.title}
                              </span>
                              {item.distanceMeters !== null &&
                                item.distanceMeters !== undefined && (
                                  <span className="text-[9px] font-medium text-[#817180] shrink-0 bg-[#FAF5F2] px-1.5 py-0.2 rounded">
                                    {item.distanceMeters}m from path
                                  </span>
                                )}
                            </div>
                            <div className="flex items-center justify-between text-[10px] text-[#817180]">
                              <span>
                                {item.sourceName || "News Wire"} •{" "}
                                {item.incidentDate
                                  ? `Occurred: ${new Date(item.incidentDate).toLocaleDateString()}`
                                  : "Occurrence date unknown"}
                              </span>
                              {item.sourceUrl && (
                                <a
                                  href={item.sourceUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#8C4BB1] hover:text-[#6E2D62] inline-flex items-center gap-0.5"
                                >
                                  <span>Source</span>
                                  <ExternalLink className="h-2.5 w-2.5" />
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Factor Limitations */}
                  {f.limitations && f.limitations.length > 0 && (
                    <div className="bg-[#FEF7EA]/60 border border-[#FDE68A] p-2 rounded-xl text-[10px] text-[#92400E]">
                      <span className="font-bold block mb-0.5">Scope Limitation:</span>
                      <p>{f.limitations[0]}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Model & Governance Architecture */}
            <div className="bg-[#FAF5F2] p-3 rounded-2xl border border-[#F0E4E9] text-[11px] text-[#817180] space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#54204E]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#26B875]" />
                <span>Deterministic Corridor Evidence Governance</span>
              </div>
              <p className="leading-snug">
                {assessment.modelGovernance.reason} No speculative 0–100 safety percentages or
                untested model predictions are manufactured.
              </p>
            </div>

            {/* Close Button */}
            <button
              onClick={() => setModalOpen(false)}
              className="w-full bg-[#6E2D62] text-white py-2.5 rounded-xl text-xs font-semibold hover:bg-[#54204E] transition cursor-pointer"
            >
              Close Dossier
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default SafetyFactorsCard;
