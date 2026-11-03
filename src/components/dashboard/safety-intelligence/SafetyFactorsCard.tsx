import React, { useState } from "react";
import { BarChart3, Users, Lightbulb, Bus, Cloud, X, Info } from "lucide-react";
import type { SafetyFactorWeight } from "@/lib/safety-intelligence.server";

interface SafetyFactorsCardProps {
  factors: SafetyFactorWeight[];
  onViewDetails?: () => void;
}

export const SafetyFactorsCard: React.FC<SafetyFactorsCardProps> = ({ factors, onViewDetails }) => {
  const [modalOpen, setModalOpen] = useState(false);

  const getFactorIcon = (factorId: string) => {
    switch (factorId) {
      case "historical_crime":
        return <BarChart3 className="h-4 w-4 text-[#6E2D62] shrink-0" />;
      case "community_reports":
        return <Users className="h-4 w-4 text-[#6E2D62] shrink-0" />;
      case "lighting_infra":
        return <Lightbulb className="h-4 w-4 text-[#6E2D62] shrink-0" />;
      case "transport_access":
        return <Bus className="h-4 w-4 text-[#6E2D62] shrink-0" />;
      case "current_conditions":
        return <Cloud className="h-4 w-4 text-[#6E2D62] shrink-0" />;
      default:
        return <BarChart3 className="h-4 w-4 text-[#6E2D62] shrink-0" />;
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
      <div className="bg-[#FFFEFD] rounded-[22px] border border-[#F0E4E9] p-5 shadow-[0_4px_20px_-4px_rgba(110,45,98,0.05)] flex flex-col justify-between h-full transition-all hover:shadow-[0_8px_25px_-4px_rgba(110,45,98,0.08)]">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="font-serif font-bold text-[#54204E] text-[15px] tracking-tight">
            Factors Affecting Safety Score
          </h3>
          <button
            onClick={handleOpenDetails}
            className="text-xs font-semibold text-[#8C4BB1] hover:text-[#6E2D62] transition-colors cursor-pointer"
          >
            View Details
          </button>
        </div>

        {/* 5 Factors List */}
        <div className="space-y-3.5 mt-3">
          {factors.map((factor) => (
            <div key={factor.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-[#302139] font-medium min-w-0 pr-2">
                  {getFactorIcon(factor.id)}
                  <span className="truncate">{factor.label}</span>
                </div>
                <span className="font-bold text-[#302139] shrink-0">{factor.percentage}%</span>
              </div>

              {/* Progress Track & Bar */}
              <div className="h-2 w-full bg-[#FAF0F3] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${factor.percentage}%`,
                    backgroundColor: factor.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Methodology Details Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-[#F0E4E9] shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0E4E9] pb-3">
              <div className="flex items-center gap-2">
                <Info className="h-5 w-5 text-[#6E2D62]" />
                <h4 className="font-serif font-bold text-lg text-[#54204E]">
                  Safety Score Methodology
                </h4>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-[#817180] leading-relaxed">
              SHEield AI calculates localized safety scores using a multi-factor weighted
              aggregation algorithm calibrated for suburban and metropolitan transit:
            </p>

            <div className="space-y-2.5">
              {factors.map((f) => (
                <div key={f.id} className="bg-[#FAF5F2] p-2.5 rounded-xl text-xs">
                  <div className="flex justify-between font-bold text-[#302139]">
                    <span>{f.label}</span>
                    <span style={{ color: f.color }}>{f.percentage}% weight</span>
                  </div>
                  <p className="text-[11px] text-[#817180] mt-1">{f.explanation}</p>
                </div>
              ))}
            </div>

            <button
              onClick={() => setModalOpen(false)}
              className="w-full bg-[#6E2D62] text-white py-2.5 rounded-xl text-xs font-semibold hover:bg-[#54204E] transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};
