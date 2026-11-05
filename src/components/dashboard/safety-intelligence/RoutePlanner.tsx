import React, { useState } from "react";
import {
  MapPin,
  ArrowLeftRight,
  Footprints,
  Bike,
  Car,
  Bus,
  ArrowRight,
  X,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

export type TravelMode = "walking" | "bike" | "car" | "transit";

interface RoutePlannerProps {
  initialFrom?: string;
  initialTo?: string;
  initialMode?: TravelMode;
  onPlanRoute?: (params: { from: string; to: string; mode: TravelMode }) => Promise<void> | void;
  isLoading?: boolean;
}

export const RoutePlanner: React.FC<RoutePlannerProps> = ({
  initialFrom = "Salt Lake, Sector V, Kolkata",
  initialTo = "Park Street, Kolkata",
  initialMode = "walking",
  onPlanRoute,
  isLoading = false,
}) => {
  const [fromValue, setFromValue] = useState(initialFrom);
  const [toValue, setToValue] = useState(initialTo);
  const [travelMode, setTravelMode] = useState<TravelMode>(initialMode);

  const handleSwap = () => {
    const temp = fromValue;
    setFromValue(toValue);
    setToValue(temp);
    toast.success("Swapped origin and destination");
  };

  const handleClearTo = () => {
    setToValue("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromValue.trim()) {
      toast.error("Please enter a starting point (From)");
      return;
    }
    if (!toValue.trim()) {
      toast.error("Please enter a destination (To)");
      return;
    }

    if (onPlanRoute) {
      await onPlanRoute({
        from: fromValue.trim(),
        to: toValue.trim(),
        mode: travelMode,
      });
    } else {
      toast.success(`Calculating safest ${travelMode} routes from ${fromValue} to ${toValue}...`);
    }
  };

  const travelModes: Array<{
    id: TravelMode;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }> = [
    { id: "walking", label: "Walking", icon: Footprints },
    { id: "bike", label: "Bike", icon: Bike },
    { id: "car", label: "Car", icon: Car },
    { id: "transit", label: "Public Transport", icon: Bus },
  ];

  return (
    <div className="bg-[#FFFEFD] rounded-[22px] border border-[#F0E4E9] p-5 shadow-[0_4px_20px_-4px_rgba(110,45,98,0.05)] transition-all hover:shadow-[0_8px_25px_-4px_rgba(110,45,98,0.08)]">
      <h3 className="font-serif font-bold text-[#54204E] text-[15px] tracking-tight mb-3">
        Plan a Safer Route
      </h3>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col lg:flex-row items-stretch lg:items-end gap-3.5"
      >
        {/* From Input Container */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#817180] mb-1">
            From
          </label>
          <div className="relative flex items-center bg-[#FAF5F2] border border-[#F0E4E9] rounded-xl px-3 py-2 focus-within:border-[#6E2D62] focus-within:ring-1 focus-within:ring-[#6E2D62] transition-all">
            <MapPin className="h-4 w-4 text-[#26B875] shrink-0 mr-2" strokeWidth={2.4} />
            <input
              type="text"
              value={fromValue}
              onChange={(e) => setFromValue(e.target.value)}
              placeholder="Starting point"
              className="w-full bg-transparent text-xs font-semibold text-[#302139] placeholder:text-[#817180] focus:outline-none"
            />
          </div>
        </div>

        {/* Swap Origin / Destination Button */}
        <div className="flex items-center justify-center self-center lg:self-end pb-1 lg:pb-1">
          <button
            type="button"
            onClick={handleSwap}
            title="Swap locations"
            className="h-8 w-8 rounded-full border border-[#F0E4E9] bg-white shadow-xs flex items-center justify-center text-[#6E2D62] hover:bg-[#FDF4F7] transition cursor-pointer"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* To Input Container */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#817180] mb-1">
            To
          </label>
          <div className="relative flex items-center bg-[#FAF5F2] border border-[#F0E4E9] rounded-xl px-3 py-2 focus-within:border-[#6E2D62] focus-within:ring-1 focus-within:ring-[#6E2D62] transition-all">
            <MapPin className="h-4 w-4 text-[#F35B63] shrink-0 mr-2" strokeWidth={2.4} />
            <input
              type="text"
              value={toValue}
              onChange={(e) => setToValue(e.target.value)}
              placeholder="Destination"
              className="w-full bg-transparent text-xs font-semibold text-[#302139] placeholder:text-[#817180] focus:outline-none pr-5"
            />
            {toValue && (
              <button
                type="button"
                onClick={handleClearTo}
                className="absolute right-2.5 text-[#817180] hover:text-[#302139] p-0.5 rounded-full"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {/* Travel Mode Selector */}
        <div className="shrink-0">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#817180] mb-1">
            Travel Mode
          </label>
          <div className="flex items-center bg-[#FAF5F2] border border-[#F0E4E9] rounded-xl p-1 gap-1">
            {travelModes.map((mode) => {
              const Icon = mode.icon;
              const isSelected = travelMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setTravelMode(mode.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-white text-[#6E2D62] shadow-xs border border-[#F0E4E9]"
                      : "text-[#817180] hover:text-[#6E2D62]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>{mode.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Button: Find Safe Routes */}
        <div className="shrink-0">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full lg:w-auto h-[38px] bg-[#6E2D62] hover:bg-[#54204E] text-white px-5 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Analyzing Routes...</span>
              </>
            ) : (
              <>
                <span>Find Safe Routes</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
