import React, { useState } from "react";
import {
  CloudRain,
  Eye,
  Car,
  Clock,
  ArrowRight,
  Sun,
  Cloud,
  CloudLightning,
  CloudFog,
  CloudOff,
  Radio,
  X,
  Info,
} from "lucide-react";
import type { CurrentConditionData } from "@/lib/safety-intelligence-types";

interface CurrentConditionsCardProps {
  data: CurrentConditionData;
  onViewDetails?: () => void;
}

export const CurrentConditionsCard: React.FC<CurrentConditionsCardProps> = ({
  data,
  onViewDetails,
}) => {
  const [showModal, setShowModal] = useState(false);

  const renderWeatherIcon = () => {
    switch (data.iconName) {
      case "sun":
        return (
          <div className="relative h-12 w-14 mb-1 flex items-center justify-center">
            <Sun className="h-10 w-10 text-amber-500 drop-shadow-[0_0_10px_rgba(245,184,61,0.6)] animate-pulse" />
          </div>
        );
      case "cloud":
        return (
          <div className="relative h-12 w-14 mb-1 flex items-center justify-center">
            <Cloud className="h-10 w-10 text-slate-400 drop-shadow-sm" />
          </div>
        );
      case "cloud-rain":
        return (
          <div className="relative h-12 w-14 mb-1 flex items-center justify-center">
            <CloudRain className="h-10 w-10 text-sky-500 drop-shadow-sm" />
          </div>
        );
      case "cloud-lightning":
        return (
          <div className="relative h-12 w-14 mb-1 flex items-center justify-center">
            <CloudLightning className="h-10 w-10 text-amber-500 drop-shadow-[0_0_8px_rgba(245,184,61,0.5)]" />
          </div>
        );
      case "cloud-fog":
        return (
          <div className="relative h-12 w-14 mb-1 flex items-center justify-center">
            <CloudFog className="h-10 w-10 text-slate-400 drop-shadow-sm" />
          </div>
        );
      case "offline":
        return (
          <div className="relative h-12 w-14 mb-1 flex items-center justify-center">
            <CloudOff className="h-9 w-9 text-[#817180]/60" />
          </div>
        );
      case "cloud-sun":
      default:
        return (
          <div className="relative h-12 w-14 mb-1">
            {/* Glowing Sun */}
            <div className="absolute top-0 left-1 h-7 w-7 rounded-full bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.6)] animate-pulse" />
            {/* Soft Blue Cloud */}
            <svg
              className="absolute bottom-0 left-0 w-12 h-8 text-sky-400 drop-shadow-sm"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z" />
            </svg>
          </div>
        );
    }
  };

  const handleOpenDetails = () => {
    setShowModal(true);
    onViewDetails?.();
  };

  return (
    <>
      <div className="bg-[#FFFEFD] rounded-[22px] border border-[#F0E4E9] p-5 shadow-[0_4px_20px_-4px_rgba(110,45,98,0.05)] flex flex-col justify-between transition-all hover:shadow-[0_8px_25px_-4px_rgba(110,45,98,0.08)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="font-serif font-bold text-[#54204E] text-[15px] tracking-tight">
              Current Conditions
            </h3>
            {(data.isStale || data.cacheStatus === "STALE") && (
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                Stale Cached
              </span>
            )}
          </div>
          <button
            onClick={handleOpenDetails}
            className="text-xs font-semibold text-[#8C4BB1] hover:text-[#6E2D62] transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span>View Details</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {/* Body: Left Weather Display & Right Metrics List */}
        <div className="flex items-center justify-between gap-4 mt-3">
          {/* Left Weather Info */}
          <div className="flex flex-col items-start pl-1 min-w-[90px]">
            {renderWeatherIcon()}
            <span className="font-serif font-extrabold text-[28px] text-[#302139] leading-tight">
              {data.temperature !== null ? `${data.temperature}°C` : "--"}
            </span>
            <span className="text-xs text-[#817180] font-medium mt-0.5 truncate max-w-[110px]">
              {data.conditionText}
            </span>
          </div>

          {/* Right Status Rows */}
          <div className="space-y-2 border-l border-[#F0E4E9] pl-3.5 flex-1 min-w-0">
            {/* Rain Chance */}
            <div className="flex items-center gap-2 text-xs text-[#302139]">
              <CloudRain className="h-3.5 w-3.5 text-[#8C4BB1] shrink-0" />
              <span className="font-medium truncate">{data.rainChance}</span>
            </div>

            {/* Visibility */}
            <div className="flex items-center gap-2 text-xs text-[#302139]">
              <Eye className="h-3.5 w-3.5 text-[#8C4BB1] shrink-0" />
              <span className="font-medium truncate">{data.visibility}</span>
            </div>

            {/* Traffic Status (Explicitly distinguished from weather) */}
            <div className="flex items-center gap-2 text-xs text-[#302139]">
              <Car className="h-3.5 w-3.5 text-[#8C4BB1] shrink-0" />
              <span
                className={`font-medium truncate ${
                  data.trafficStatus === "unavailable" ? "text-[#817180]" : "text-[#302139]"
                }`}
              >
                {data.traffic}
              </span>
            </div>

            {/* Timestamp & Freshness */}
            <div className="flex items-center gap-2 text-xs text-[#817180]">
              <Clock className="h-3.5 w-3.5 text-[#8C4BB1] shrink-0" />
              <span className="text-[11px] font-medium truncate">{data.updatedAgo}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Weather & Environmental Telemetry Details Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-3xl border border-[#F0E4E9] shadow-2xl max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#F8EBF0] text-[#6E2D62] rounded-xl">
                  <Radio className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#26B875] bg-[#E8F8F0] px-2 py-0.5 rounded-full">
                    Live Meteorological Telemetry
                  </span>
                  <h3 className="font-serif font-bold text-lg text-[#54204E] mt-1">
                    Environmental Conditions
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 rounded-full text-[#817180] hover:text-[#54204E] hover:bg-[#F8EBF0] transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-2.5 bg-[#FAF5F2] p-3.5 rounded-2xl border border-[#F0E4E9]">
              <div className="bg-white p-2.5 rounded-xl border border-[#F0E4E9]">
                <span className="text-[10px] text-[#817180] font-semibold uppercase block">
                  Ambient Temperature
                </span>
                <span className="font-bold text-base text-[#302139]">
                  {data.temperature !== null ? `${data.temperature}°C` : "--"}
                </span>
                <p className="text-[10px] text-[#817180] mt-0.5">{data.conditionText}</p>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-[#F0E4E9]">
                <span className="text-[10px] text-[#817180] font-semibold uppercase block">
                  Precipitation Risk
                </span>
                <span className="font-bold text-base text-[#302139]">
                  {data.rainProbability !== null ? `${data.rainProbability}%` : "Not detected"}
                </span>
                <p className="text-[10px] text-[#817180] mt-0.5">
                  {data.forecastPeriod || data.rainChance}
                </p>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-[#F0E4E9]">
                <span className="text-[10px] text-[#817180] font-semibold uppercase block">
                  Humidity & Wind
                </span>
                <span className="font-bold text-base text-[#302139]">
                  {data.humidity !== null && data.humidity !== undefined
                    ? `${data.humidity}% RH`
                    : "--"}
                </span>
                <p className="text-[10px] text-[#817180] mt-0.5">
                  {data.windSpeedKmH !== null && data.windSpeedKmH !== undefined
                    ? `${data.windSpeedKmH} km/h wind`
                    : "Wind unmeasured"}
                </p>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-[#F0E4E9]">
                <span className="text-[10px] text-[#817180] font-semibold uppercase block">
                  Atmospheric Visibility
                </span>
                <span className="font-bold text-base text-[#302139]">
                  {data.visibilityMeters !== null
                    ? `${(data.visibilityMeters / 1000).toFixed(1)} km`
                    : data.visibility}
                </span>
                <p className="text-[10px] text-[#817180] mt-0.5">NWP-model reported</p>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-[#F0E4E9] col-span-2">
                <span className="text-[10px] text-[#817180] font-semibold uppercase block">
                  Live Traffic Telemetry
                </span>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-bold text-xs text-[#817180]">
                    Live traffic data unavailable
                  </span>
                  <span className="text-[9px] font-semibold text-[#8C4BB1] bg-[#F8EBF0] px-2 py-0.5 rounded-full">
                    Sensor feed unconfigured
                  </span>
                </div>
                <p className="text-[10px] text-[#A69AA5] mt-0.5">
                  SHEield AI lacks real-time traffic sensor hardware for this coordinate point.
                </p>
              </div>
            </div>

            {/* Provider Attribution and Timestamps */}
            <div className="space-y-1.5 text-xs text-[#302139] bg-[#FFFEFD] p-3 rounded-xl border border-[#F0E4E9]">
              <div className="flex justify-between">
                <span className="text-[#817180]">Provider:</span>
                <span className="font-medium text-[#54204E]">{data.provider}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#817180]">Cache Status:</span>
                <span className="font-medium text-[#26B875]">
                  {data.cacheStatus || (data.updatedAgo.includes("Cached") ? "CACHED" : "LIVE")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#817180]">Model Observation Time:</span>
                <span className="font-medium">
                  {data.observedAt ? new Date(data.observedAt).toLocaleTimeString() : "Unavailable"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#817180]">Server Fetch Time:</span>
                <span className="font-medium">
                  {data.fetchedAt ? new Date(data.fetchedAt).toLocaleTimeString() : "Unavailable"}
                </span>
              </div>
            </div>

            {/* Limitations Notice */}
            <div className="bg-[#FEF7EA]/70 border border-[#FDE68A] p-2.5 rounded-xl text-[11px] text-[#92400E] flex items-start gap-2">
              <Info className="h-4 w-4 shrink-0 text-[#D97706] mt-0.5" />
              <span>
                Live weather is cached server-side on a 5-minute interval. Traffic status requires
                commercial live sensor integration and is kept strictly separate from the safety
                score.
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CurrentConditionsCard;
