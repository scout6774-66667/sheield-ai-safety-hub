import React, { useState, useEffect, useRef } from "react";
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
  Compass,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { searchPlaceCandidates } from "@/lib/safety-intelligence.server";
import type { PlaceCandidate } from "@/lib/safety-intelligence-types";

export type TravelMode = "walking" | "bike" | "car" | "transit";

interface RoutePlannerProps {
  initialFrom?: string;
  initialTo?: string;
  initialMode?: TravelMode;
  onPlanRoute?: (params: {
    from: string;
    to: string;
    mode: TravelMode;
    fromCoords?: { lat: number; lng: number };
    toCoords?: { lat: number; lng: number };
  }) => Promise<void> | void;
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
  const [fromCoords, setFromCoords] = useState<{ lat: number; lng: number } | undefined>();
  const [toCoords, setToCoords] = useState<{ lat: number; lng: number } | undefined>();
  const [travelMode, setTravelMode] = useState<TravelMode>(initialMode);

  // Ambiguity / suggestions state
  const [fromSuggestions, setFromSuggestions] = useState<PlaceCandidate[]>([]);
  const [toSuggestions, setToSuggestions] = useState<PlaceCandidate[]>([]);
  const [showFromSuggestions, setShowFromSuggestions] = useState(false);
  const [showToSuggestions, setShowToSuggestions] = useState(false);
  const [isSearchingPlaces, setIsSearchingPlaces] = useState(false);

  const fromContainerRef = useRef<HTMLDivElement>(null);
  const toContainerRef = useRef<HTMLDivElement>(null);

  // Close suggestions on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (fromContainerRef.current && !fromContainerRef.current.contains(e.target as Node)) {
        setShowFromSuggestions(false);
      }
      if (toContainerRef.current && !toContainerRef.current.contains(e.target as Node)) {
        setShowToSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced place suggestions for "From"
  useEffect(() => {
    if (fromValue.trim().length < 3) {
      setFromSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        setIsSearchingPlaces(true);
        const candidates = await searchPlaceCandidates({ data: { query: fromValue.trim() } });
        setFromSuggestions(candidates || []);
      } catch (err) {
        console.warn("Place candidate lookup notice:", err);
      } finally {
        setIsSearchingPlaces(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [fromValue]);

  // Debounced place suggestions for "To"
  useEffect(() => {
    if (toValue.trim().length < 3) {
      setToSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        setIsSearchingPlaces(true);
        const candidates = await searchPlaceCandidates({ data: { query: toValue.trim() } });
        setToSuggestions(candidates || []);
      } catch (err) {
        console.warn("Place candidate lookup notice:", err);
      } finally {
        setIsSearchingPlaces(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [toValue]);

  const handleSwap = () => {
    const tempVal = fromValue;
    const tempCoords = fromCoords;
    setFromValue(toValue);
    setFromCoords(toCoords);
    setToValue(tempVal);
    setToCoords(tempCoords);
    toast.success("Swapped origin and destination");
  };

  const handleDetectCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }
    toast.info("Requesting current device coordinates...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setFromValue("Current Location");
        setFromCoords(coords);
        setShowFromSuggestions(false);
        toast.success(
          `Origin set to GPS coordinates: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`,
        );
      },
      (err) => {
        console.warn("GPS location notice:", err.message);
        toast.error("Could not obtain GPS permission. Please enter an address manually.");
      },
      { timeout: 7000, enableHighAccuracy: false },
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowFromSuggestions(false);
    setShowToSuggestions(false);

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
        fromCoords,
        toCoords,
      });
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
    { id: "transit", label: "Transit", icon: Bus },
  ];

  return (
    <div className="bg-[#FFFEFD] rounded-[22px] border border-[#F0E4E9] p-5 shadow-[0_4px_20px_-4px_rgba(110,45,98,0.05)] transition-all hover:shadow-[0_8px_25px_-4px_rgba(110,45,98,0.08)]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="font-serif font-bold text-[#54204E] text-[15px] tracking-tight">
            Plan a Journey with Real Safety Intelligence
          </h3>
          <p className="text-[11px] text-[#817180] mt-0.5">
            Query real road navigation, check recent verified safety reports near each corridor, and
            compare travel time trade-offs.
          </p>
        </div>

        {/* Quick Route Presets */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[10px]">
          <span className="text-[#817180] font-medium mr-1">Presets:</span>
          <button
            type="button"
            onClick={() => {
              setFromValue("Salt Lake, Sector V, Kolkata");
              setFromCoords({ lat: 22.5735, lng: 88.4331 });
              setToValue("Park Street, Kolkata");
              setToCoords({ lat: 22.5532, lng: 88.3512 });
            }}
            className="px-2 py-0.5 rounded-full bg-purple-50 text-[#6E2D62] border border-purple-200 hover:bg-purple-100 font-medium transition cursor-pointer"
          >
            Salt Lake → Park Street
          </button>
          <button
            type="button"
            onClick={() => {
              setFromValue("Howrah Railway Station, Howrah");
              setFromCoords({ lat: 22.584, lng: 88.3426 });
              setToValue("Park Street, Kolkata");
              setToCoords({ lat: 22.5532, lng: 88.3512 });
            }}
            className="px-2 py-0.5 rounded-full bg-purple-50 text-[#6E2D62] border border-purple-200 hover:bg-purple-100 font-medium transition cursor-pointer"
          >
            Howrah → Park Street
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col lg:flex-row items-stretch lg:items-end gap-3.5"
      >
        {/* From Input Container with Autocomplete */}
        <div ref={fromContainerRef} className="flex-1 min-w-[200px] relative">
          <div className="flex items-center justify-between mb-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#817180]">
              From (Origin)
            </label>
            <button
              type="button"
              onClick={handleDetectCurrentLocation}
              className="text-[10px] font-bold text-[#6E2D62] hover:underline flex items-center gap-1 cursor-pointer"
              title="Use current GPS location"
            >
              <Compass className="h-3 w-3" />
              <span>Use Current GPS</span>
            </button>
          </div>
          <div className="relative flex items-center bg-[#FAF5F2] border border-[#F0E4E9] rounded-xl px-3 py-2 focus-within:border-[#6E2D62] focus-within:ring-1 focus-within:ring-[#6E2D62] transition-all">
            <MapPin className="h-4 w-4 text-[#26B875] shrink-0 mr-2" strokeWidth={2.4} />
            <input
              type="text"
              value={fromValue}
              onChange={(e) => {
                setFromValue(e.target.value);
                setFromCoords(undefined);
                setShowFromSuggestions(true);
              }}
              onFocus={() => setShowFromSuggestions(true)}
              placeholder="Enter starting landmark or address"
              className="w-full bg-transparent text-xs font-semibold text-[#302139] placeholder:text-[#817180] focus:outline-none"
            />
            {fromValue && (
              <button
                type="button"
                onClick={() => {
                  setFromValue("");
                  setFromCoords(undefined);
                }}
                className="text-[#817180] hover:text-[#302139] p-0.5 rounded-full"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Place Ambiguity / Candidate Dropdown */}
          {showFromSuggestions && fromSuggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-[#F0E4E9] rounded-xl shadow-xl z-50 overflow-hidden max-h-56 overflow-y-auto">
              <div className="p-1.5 text-[10px] font-bold uppercase tracking-wider text-[#817180] bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <span>Select Resolved Location</span>
                {isSearchingPlaces && (
                  <Loader2 className="h-2.5 w-2.5 animate-spin text-[#6E2D62]" />
                )}
              </div>
              {fromSuggestions.map((candidate, idx) => (
                <button
                  key={`from-cand-${idx}`}
                  type="button"
                  onClick={() => {
                    setFromValue(candidate.displayName);
                    setFromCoords({ lat: candidate.lat, lng: candidate.lng });
                    setShowFromSuggestions(false);
                    toast.success(`Selected origin: ${candidate.displayName.split(",")[0]}`);
                  }}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-[#FDF4F7] flex items-start gap-2 border-b border-gray-50 last:border-b-0 cursor-pointer transition"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#26B875] shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-[11px] truncate">
                      {candidate.displayName}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      Coordinates: {candidate.lat.toFixed(4)}, {candidate.lng.toFixed(4)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Swap Origin / Destination Button */}
        <div className="flex items-center justify-center self-center lg:self-end pb-1">
          <button
            type="button"
            onClick={handleSwap}
            title="Swap origin and destination"
            className="h-8 w-8 rounded-full border border-[#F0E4E9] bg-white shadow-xs flex items-center justify-center text-[#6E2D62] hover:bg-[#FDF4F7] transition cursor-pointer"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* To Input Container with Autocomplete */}
        <div ref={toContainerRef} className="flex-1 min-w-[200px] relative">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#817180] mb-1">
            To (Destination)
          </label>
          <div className="relative flex items-center bg-[#FAF5F2] border border-[#F0E4E9] rounded-xl px-3 py-2 focus-within:border-[#6E2D62] focus-within:ring-1 focus-within:ring-[#6E2D62] transition-all">
            <MapPin className="h-4 w-4 text-[#F35B63] shrink-0 mr-2" strokeWidth={2.4} />
            <input
              type="text"
              value={toValue}
              onChange={(e) => {
                setToValue(e.target.value);
                setToCoords(undefined);
                setShowToSuggestions(true);
              }}
              onFocus={() => setShowToSuggestions(true)}
              placeholder="Enter destination landmark or address"
              className="w-full bg-transparent text-xs font-semibold text-[#302139] placeholder:text-[#817180] focus:outline-none pr-5"
            />
            {toValue && (
              <button
                type="button"
                onClick={() => {
                  setToValue("");
                  setToCoords(undefined);
                }}
                className="absolute right-2.5 text-[#817180] hover:text-[#302139] p-0.5 rounded-full"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Place Ambiguity / Candidate Dropdown */}
          {showToSuggestions && toSuggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-[#F0E4E9] rounded-xl shadow-xl z-50 overflow-hidden max-h-56 overflow-y-auto">
              <div className="p-1.5 text-[10px] font-bold uppercase tracking-wider text-[#817180] bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <span>Select Resolved Location</span>
                {isSearchingPlaces && (
                  <Loader2 className="h-2.5 w-2.5 animate-spin text-[#6E2D62]" />
                )}
              </div>
              {toSuggestions.map((candidate, idx) => (
                <button
                  key={`to-cand-${idx}`}
                  type="button"
                  onClick={() => {
                    setToValue(candidate.displayName);
                    setToCoords({ lat: candidate.lat, lng: candidate.lng });
                    setShowToSuggestions(false);
                    toast.success(`Selected destination: ${candidate.displayName.split(",")[0]}`);
                  }}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-[#FDF4F7] flex items-start gap-2 border-b border-gray-50 last:border-b-0 cursor-pointer transition"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#F35B63] shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-[11px] truncate">
                      {candidate.displayName}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      Coordinates: {candidate.lat.toFixed(4)}, {candidate.lng.toFixed(4)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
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
                  onClick={() => {
                    setTravelMode(mode.id);
                    if (mode.id === "transit") {
                      toast.info(
                        "Note: Transit schedule timetables are not supported by the public engine; road path is shown with transit indicators.",
                      );
                    }
                  }}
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
                <span>Matching Incidents...</span>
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

      {/* Mode Limitation Disclosure for Transit */}
      {travelMode === "transit" && (
        <div className="mt-2.5 px-3 py-1.5 bg-amber-50/70 border border-amber-200 rounded-lg text-[10px] text-amber-800 flex items-center gap-1.5">
          <AlertCircle className="h-3 w-3 shrink-0 text-amber-600" />
          <span>
            <strong>Transit Notice:</strong> Timetable bus/metro scheduling is not provided by the
            public routing engine. Navigable road corridor is displayed with nearby transit stops
            indicated.
          </span>
        </div>
      )}
    </div>
  );
};
