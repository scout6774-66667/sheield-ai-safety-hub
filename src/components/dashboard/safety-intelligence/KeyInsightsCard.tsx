import React, { useState } from "react";
import {
  TrendingUp,
  Users,
  Bus,
  AlertTriangle,
  ChevronRight,
  ShieldAlert,
  CloudRain,
  Info,
  Clock,
  ShieldCheck,
  X,
} from "lucide-react";
import type { KeyInsightItem } from "@/lib/safety-intelligence-types";

interface KeyInsightsCardProps {
  insights: KeyInsightItem[];
  onInsightClick?: (insight: KeyInsightItem) => void;
}

export const KeyInsightsCard: React.FC<KeyInsightsCardProps> = ({ insights, onInsightClick }) => {
  const [selectedInsight, setSelectedInsight] = useState<KeyInsightItem | null>(null);

  const getIcon = (iconType: KeyInsightItem["iconType"], type: KeyInsightItem["type"]) => {
    switch (iconType) {
      case "trending-up":
        return (
          <div className="h-6 w-6 rounded-full bg-[#E8F8F0] text-[#26B875] flex items-center justify-center shrink-0">
            <TrendingUp className="h-3.5 w-3.5" strokeWidth={2.4} />
          </div>
        );
      case "users":
        return (
          <div className="h-6 w-6 rounded-full bg-[#E8F8F0] text-[#26B875] flex items-center justify-center shrink-0">
            <Users className="h-3.5 w-3.5" strokeWidth={2.4} />
          </div>
        );
      case "bus":
        return (
          <div className="h-6 w-6 rounded-full bg-[#F5ECF9] text-[#8C4BB1] flex items-center justify-center shrink-0">
            <Bus className="h-3.5 w-3.5" strokeWidth={2.4} />
          </div>
        );
      case "cloud-rain":
        return (
          <div className="h-6 w-6 rounded-full bg-[#FEF7EA] text-[#F5B83D] flex items-center justify-center shrink-0">
            <CloudRain className="h-3.5 w-3.5" strokeWidth={2.4} />
          </div>
        );
      case "alert-triangle":
        return (
          <div className="h-6 w-6 rounded-full bg-[#FEF7EA] text-[#F5B83D] flex items-center justify-center shrink-0">
            <AlertTriangle className="h-3.5 w-3.5" strokeWidth={2.4} />
          </div>
        );
      case "shield-alert":
        return (
          <div className="h-6 w-6 rounded-full bg-[#FDECEE] text-[#F35B63] flex items-center justify-center shrink-0">
            <ShieldAlert className="h-3.5 w-3.5" strokeWidth={2.4} />
          </div>
        );
      default:
        return (
          <div
            className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 ${
              type === "positive"
                ? "bg-[#E8F8F0] text-[#26B875]"
                : type === "caution"
                  ? "bg-[#FEF7EA] text-[#F5B83D]"
                  : "bg-[#F5ECF9] text-[#8C4BB1]"
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" strokeWidth={2.4} />
          </div>
        );
    }
  };

  const handleClick = (item: KeyInsightItem) => {
    setSelectedInsight(item);
    onInsightClick?.(item);
  };

  return (
    <>
      <div className="bg-[#FFFEFD] rounded-[22px] border border-[#F0E4E9] p-5 shadow-[0_4px_20px_-4px_rgba(110,45,98,0.05)] flex flex-col justify-between transition-all hover:shadow-[0_8px_25px_-4px_rgba(110,45,98,0.08)]">
        {/* Heading */}
        <div className="flex items-center justify-between">
          <h3 className="font-serif font-bold text-[#54204E] text-[15px] tracking-tight">
            Key Insights
          </h3>
          <span className="text-[10px] font-semibold text-[#8C4BB1] bg-[#F8EBF0] px-2 py-0.5 rounded-full">
            {insights.length} active
          </span>
        </div>

        {/* Dynamic List Items or Empty State */}
        <div className="space-y-2 mt-3">
          {insights.length > 0 ? (
            insights.map((item) => (
              <button
                key={item.id}
                onClick={() => handleClick(item)}
                className="w-full flex items-center justify-between text-left group hover:bg-[#FDF7F9] p-1.5 -mx-1.5 rounded-xl transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0 pr-2">
                  {getIcon(item.iconType, item.type)}
                  <span className="text-xs font-medium text-[#302139] group-hover:text-[#6E2D62] transition-colors truncate">
                    {item.text}
                  </span>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-[#817180] group-hover:text-[#6E2D62] transition-transform group-hover:translate-x-0.5 shrink-0" />
              </button>
            ))
          ) : (
            <div className="py-6 px-3 text-center flex flex-col items-center justify-center text-[#817180] gap-1.5">
              <Info className="h-5 w-5 text-[#8C4BB1]/60" />
              <p className="text-xs font-medium">
                No contextual insights available for this sector
              </p>
              <p className="text-[10px] text-[#A69AA5]">
                Try selecting a metropolitan corridor with indexed records.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Insight Details Modal */}
      {selectedInsight && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setSelectedInsight(null)}
        >
          <div
            className="bg-white rounded-3xl border border-[#F0E4E9] shadow-2xl max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                {getIcon(selectedInsight.iconType, selectedInsight.type)}
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        selectedInsight.severity === "HIGH"
                          ? "bg-[#FDECEE] text-[#F35B63]"
                          : selectedInsight.severity === "MODERATE"
                            ? "bg-[#FEF7EA] text-[#D97706]"
                            : selectedInsight.severity === "SAFE"
                              ? "bg-[#E8F8F0] text-[#26B875]"
                              : "bg-[#F3E8FF] text-[#8C4BB1]"
                      }`}
                    >
                      {selectedInsight.severity} Priority
                    </span>
                    {selectedInsight.confidence && (
                      <span className="text-[10px] text-[#817180] font-medium">
                        {selectedInsight.confidence} Confidence
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif font-bold text-lg text-[#54204E] mt-1">
                    {selectedInsight.title}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedInsight(null)}
                className="p-1 rounded-full text-[#817180] hover:text-[#54204E] hover:bg-[#F8EBF0] transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Description */}
            <p className="text-xs text-[#302139] leading-relaxed bg-[#FAF5F2] p-3 rounded-2xl border border-[#F0E4E9]">
              {selectedInsight.description}
            </p>

            {/* Evidence, Method & Coverage Grid */}
            {(selectedInsight.calculationMethod ||
              selectedInsight.geographicCoverage ||
              selectedInsight.dateRange) && (
              <div className="bg-[#FAF5F2] p-3 rounded-2xl border border-[#F0E4E9] space-y-1.5 text-xs">
                {selectedInsight.calculationMethod && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#817180] shrink-0">Method:</span>
                    <span className="font-medium text-[#54204E] text-right truncate">
                      {selectedInsight.calculationMethod}
                    </span>
                  </div>
                )}
                {selectedInsight.geographicCoverage && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#817180] shrink-0">Coverage:</span>
                    <span className="font-medium text-[#302139] text-right truncate">
                      {selectedInsight.geographicCoverage}
                    </span>
                  </div>
                )}
                {selectedInsight.dateRange && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#817180] shrink-0">Date Range:</span>
                    <span className="font-medium text-[#302139] text-right">
                      {selectedInsight.dateRange}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Supporting Factors */}
            {selectedInsight.supportingFactors && selectedInsight.supportingFactors.length > 0 && (
              <div>
                <h4 className="text-[11px] font-bold uppercase text-[#817180] tracking-wider mb-1.5 flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#26B875]" />
                  <span>Supporting Telemetry & Factors</span>
                </h4>
                <ul className="space-y-1">
                  {selectedInsight.supportingFactors.map((factor, idx) => (
                    <li
                      key={idx}
                      className="text-xs text-[#302139] flex items-center gap-2 bg-[#FFFEFD] px-2.5 py-1.5 rounded-lg border border-[#F0E4E9]/70"
                    >
                      <div className="h-1.5 w-1.5 rounded-full bg-[#6E2D62]" />
                      <span>{factor}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Limitations Notice */}
            {selectedInsight.limitations && selectedInsight.limitations.length > 0 && (
              <div className="bg-[#FEF7EA]/60 border border-[#FDE68A] p-2.5 rounded-xl">
                <span className="text-[10px] font-bold text-[#D97706] block mb-0.5">
                  Scope & Spatial Limitations
                </span>
                <ul className="space-y-0.5">
                  {selectedInsight.limitations.map((lim, idx) => (
                    <li key={idx} className="text-[11px] text-[#92400E] leading-snug">
                      • {lim}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Provenance & Timestamp Footer */}
            <div className="pt-2 border-t border-[#F0E4E9] flex items-center justify-between text-[11px] text-[#817180]">
              <div className="flex items-center gap-1">
                <span className="font-semibold text-[#54204E]">Source:</span>
                <span className="truncate max-w-[200px]">{selectedInsight.source}</span>
              </div>
              {selectedInsight.observedAt && (
                <div className="flex items-center gap-1 text-[10px] text-[#A69AA5]">
                  <Clock className="h-3 w-3" />
                  <span>{new Date(selectedInsight.observedAt).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default KeyInsightsCard;
