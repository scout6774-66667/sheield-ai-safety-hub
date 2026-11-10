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
  Crosshair,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { searchPlaceCandidates, reverseGeocodePlace } from "@/lib/safety-intelligence.server";
import type { PlaceCandidate } from "@/lib/safety-intelligence-types";

export type TravelMode = "walking" | "bike" | "car" | "transit";

interface RoutePlannerProps {
  initialFrom?: string;
  initialTo?: string;
  initialMode?: TravelMode;
  externalDestination?: { name: string; lat?: number; lng?: number } | null;
  defaultOrigin?: { name: string; lat: number; lng: number };
  onPlanRoute?: (params: {
    from: string;
    to: string;
    mode: TravelMode;
    fromCoords?: { lat: number; lng: number };
    toCoords?: { lat: number; lng: number };
  }) => Promise<void> | void;
  isLoading?: boolean;
  onStartMapPick?: (target: "from" | "to") => void;
  mapPickingTarget?: "from" | "to" | null;
  mapPickedLocation?: { target: "from" | "to"; candidate: PlaceCandidate } | null;
  onInvalidateRoute?: () => void;
  onEndpointsChange?: (endpoints: {
    from?: { name: string; lat: number; lng: number } | null;
    to?: { name: string; lat: number; lng: number } | null;
  }) => void;
}

export const RoutePlanner: React.FC<RoutePlannerProps> = ({
  initialFrom = "",
  initialTo = "",
  initialMode = "walking",
  externalDestination = null,
  defaultOrigin,
  onPlanRoute,
  isLoading = false,
  onStartMapPick,
  mapPickingTarget = null,
  mapPickedLocation = null,
  onInvalidateRoute,
  onEndpointsChange,
}) => {
  const [fromValue, setFromValue] = useState(initialFrom);
  const [toValue, setToValue] = useState(initialTo);
  const [fromCoords, setFromCoords] = useState<{ lat: number; lng: number } | undefined>();
  const [toCoords, setToCoords] = useState<{ lat: number; lng: number } | undefined>();
  const [fromCandidate, setFromCandidate] = useState<PlaceCandidate | null>(null);
  const [toCandidate, setToCandidate] = useState<PlaceCandidate | null>(null);
  const [travelMode, setTravelMode] = useState<TravelMode>(initialMode);

  // Notify parent of endpoint selection changes for map waypoint markers
  useEffect(() => {
    onEndpointsChange?.({
      from: fromCoords ? { name: fromValue, lat: fromCoords.lat, lng: fromCoords.lng } : null,
      to: toCoords ? { name: toValue, lat: toCoords.lat, lng: toCoords.lng } : null,
    });
  }, [fromValue, fromCoords, toValue, toCoords, onEndpointsChange]);

  // Ambiguity / suggestions state
  const [fromSuggestions, setFromSuggestions] = useState<PlaceCandidate[]>([]);
  const [toSuggestions, setToSuggestions] = useState<PlaceCandidate[]>([]);
  const [showFromSuggestions, setShowFromSuggestions] = useState(false);
  const [showToSuggestions, setShowToSuggestions] = useState(false);
  const [isSearchingFrom, setIsSearchingFrom] = useState(false);
  const [isSearchingTo, setIsSearchingTo] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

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

  // Update when user picks a point directly on the map
  useEffect(() => {
    if (mapPickedLocation) {
      if (mapPickedLocation.target === "from") {
        setFromValue(mapPickedLocation.candidate.displayName);
        setFromCoords({
          lat: mapPickedLocation.candidate.lat,
          lng: mapPickedLocation.candidate.lng,
        });
        setFromCandidate(mapPickedLocation.candidate);
        setShowFromSuggestions(false);
        onInvalidateRoute?.();
        toast.success(
          `Origin set via map: ${mapPickedLocation.candidate.name || "Selected point"}`,
        );
      } else if (mapPickedLocation.target === "to") {
        setToValue(mapPickedLocation.candidate.displayName);
        setToCoords({
          lat: mapPickedLocation.candidate.lat,
          lng: mapPickedLocation.candidate.lng,
        });
        setToCandidate(mapPickedLocation.candidate);
        setShowToSuggestions(false);
        onInvalidateRoute?.();
        toast.success(
          `Destination set via map: ${mapPickedLocation.candidate.name || "Selected point"}`,
        );
      }
    }
  }, [mapPickedLocation, onInvalidateRoute]);

  // Update when destination is selected externally from Nearby Insights
  useEffect(() => {
    if (externalDestination) {
      setToValue(externalDestination.name);
      if (
        typeof externalDestination.lat === "number" &&
        typeof externalDestination.lng === "number" &&
        !isNaN(externalDestination.lat) &&
        !isNaN(externalDestination.lng)
      ) {
        setToCoords({ lat: externalDestination.lat, lng: externalDestination.lng });
        setToCandidate({
          name: externalDestination.name,
          displayName: externalDestination.name,
          lat: externalDestination.lat,
          lng: externalDestination.lng,
          type: "facility",
        });
      } else {
        setToCoords(undefined);
        setToCandidate(null);
      }

      // If origin is empty, auto-fill with current valid default origin / assessment location
      if (!fromValue.trim() && defaultOrigin) {
        setFromValue(defaultOrigin.name);
        setFromCoords({ lat: defaultOrigin.lat, lng: defaultOrigin.lng });
        setFromCandidate({
          name: defaultOrigin.name,
          displayName: defaultOrigin.name,
          lat: defaultOrigin.lat,
          lng: defaultOrigin.lng,
          type: "locality",
        });
      }

      onInvalidateRoute?.();
    }
  }, [externalDestination, defaultOrigin, fromValue, onInvalidateRoute]);

  // Debounced place suggestions for "From" (400ms to respect rate limits)
  useEffect(() => {
    const query = fromValue.trim();
    if (query.length < 2 || query.startsWith("[Map Selected]")) {
      setFromSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsSearchingFrom(true);
        const candidates = await searchPlaceCandidates({ data: { query } });
        setFromSuggestions(candidates || []);
      } catch (err) {
        console.warn("Place candidate lookup notice:", err);
      } finally {
        setIsSearchingFrom(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [fromValue]);

  // Debounced place suggestions for "To" (400ms to respect rate limits)
  useEffect(() => {
    const query = toValue.trim();
    if (query.length < 2 || query.startsWith("[Map Selected]")) {
      setToSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsSearchingTo(true);
        const candidates = await searchPlaceCandidates({ data: { query } });
        setToSuggestions(candidates || []);
      } catch (err) {
        console.warn("Place candidate lookup notice:", err);
      } finally {
        setIsSearchingTo(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [toValue]);

  // Swapping origin and destination swaps all associated metadata
  const handleSwap = () => {
    const tempVal = fromValue;
    const tempCoords = fromCoords;
    const tempCand = fromCandidate;

    setFromValue(toValue);
    setFromCoords(toCoords);
    setFromCandidate(toCandidate);

    setToValue(tempVal);
    setToCoords(tempCoords);
    setToCandidate(tempCand);

    setShowFromSuggestions(false);
    setShowToSuggestions(false);
    onInvalidateRoute?.();
    toast.info("Swapped origin and destination");
  };

  // Detect current GPS location and reverse-geocode to real West Bengal locality
  const handleDetectCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const resolved = await reverseGeocodePlace({
            data: { lat: latitude, lng: longitude },
          });

          if (resolved) {
            setFromValue(resolved.displayName);
            setFromCoords({ lat: latitude, lng: longitude });
            setFromCandidate(resolved);
            onInvalidateRoute?.();
            toast.success(`Location set: ${resolved.name || "Current GPS Location"}`);
          } else {
            setFromValue(`Current GPS (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
            setFromCoords({ lat: latitude, lng: longitude });
            onInvalidateRoute?.();
            toast.success("GPS location obtained");
          }
        } catch (err) {
          setFromValue(`Current GPS (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
          setFromCoords({ lat: latitude, lng: longitude });
          onInvalidateRoute?.();
          toast.success("GPS coordinates detected");
        } finally {
          setGpsLoading(false);
        }
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          toast.error("Location permission denied. Please enter your starting location manually.");
        } else if (err.code === err.TIMEOUT) {
          toast.error("GPS location request timed out. Please enter address manually.");
        } else {
          toast.error("Unable to determine GPS location. Please type your location.");
        }
      },
      { timeout: 10000, enableHighAccuracy: true },
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromValue.trim()) {
      toast.error("Please enter a starting point");
      return;
    }
    if (!toValue.trim()) {
      toast.error("Please enter a destination");
      return;
    }
    if (onPlanRoute) {
      onPlanRoute({
        from: fromValue.trim(),
        to: toValue.trim(),
        mode: travelMode,
        fromCoords,
        toCoords,
      });
    }
  };

  const modes: { id: TravelMode; label: string; icon: React.ReactNode; desc: string }[] = [
    {
      id: "walking",
      label: "Walking",
      icon: <Footprints className="h-4 w-4" />,
      desc: "Pedestrian walkways & street corridors",
    },
    {
      id: "bike",
      label: "Bicycle (Cycling)",
      icon: <Bike className="h-4 w-4" />,
      desc: "Cycling paths & secondary roads",
    },
    {
      id: "car",
      label: "Car",
      icon: <Car className="h-4 w-4" />,
      desc: "Primary roads & vehicular highways",
    },
    {
      id: "transit",
      label: "Public Transit",
      icon: <Bus className="h-4 w-4" />,
      desc: "Bus/train schedules unavailable in engine",
    },
  ];

  // Verified West Bengal regional corridor presets
  const westBengalPresets = [
    {
      label: "Belgharia → Barasat",
      region: "North 24 Parganas Corridor",
      from: "Belgharia, Kamarhati, North 24 Parganas, West Bengal, 700056",
      fromCoords: { lat: 22.656, lng: 88.384 },
      to: "Barasat District Headquarters, North 24 Parganas, West Bengal, 700124",
      toCoords: { lat: 22.723, lng: 88.481 },
    },
    {
      label: "Salt Lake → Park Street",
      region: "Greater Kolkata Hub",
      from: "Sector V, Salt Lake, Kolkata, West Bengal, 700091",
      fromCoords: { lat: 22.5735, lng: 88.4331 },
      to: "Park Street (Mother Teresa Sarani), Kolkata, West Bengal, 700016",
      toCoords: { lat: 22.5532, lng: 88.3512 },
    },
    {
      label: "Howrah → Serampore",
      region: "Howrah & Hooghly Belt",
      from: "Howrah Railway Station, Howrah, West Bengal, 711101",
      fromCoords: { lat: 22.584, lng: 88.3426 },
      to: "Serampore Sub-divisional Town, Hooghly, West Bengal, 712201",
      toCoords: { lat: 22.75, lng: 88.34 },
    },
    {
      label: "Krishnanagar → Nabadwip",
      region: "Nadia Heritage Corridor",
      from: "Krishnanagar, Nadia District Headquarters, West Bengal, 741101",
      fromCoords: { lat: 23.4, lng: 88.5 },
      to: "Nabadwip Dham, Nadia, West Bengal, 741302",
      toCoords: { lat: 23.42, lng: 88.37 },
    },
    {
      label: "Bolpur → Ilambazar",
      region: "Birbhum Rural Link",
      from: "Bolpur (Santiniketan / Visva Bharati), Birbhum, West Bengal, 731204",
      fromCoords: { lat: 23.67, lng: 87.69 },
      to: "Ilambazar, Birbhum, West Bengal, 731214",
      toCoords: { lat: 23.63, lng: 87.53 },
    },
    {
      label: "Bankura → Bishnupur",
      region: "Bankura Historical Belt",
      from: "Bankura Town & District Headquarters, West Bengal, 722101",
      fromCoords: { lat: 23.23, lng: 87.07 },
      to: "Bishnupur Heritage Town, Bankura, West Bengal, 722122",
      toCoords: { lat: 23.07, lng: 87.32 },
    },
    {
      label: "Siliguri → Jalpaiguri",
      region: "North Bengal Plains",
      from: "Siliguri City & Junction, Darjeeling / Jalpaiguri, West Bengal, 734001",
      fromCoords: { lat: 26.7271, lng: 88.3953 },
      to: "Jalpaiguri Town & District Headquarters, West Bengal, 735101",
      toCoords: { lat: 26.54, lng: 88.72 },
    },
    {
      label: "Darjeeling → Kurseong",
      region: "Darjeeling Hill Highway",
      from: "Darjeeling Mall (Chowrasta), Darjeeling, West Bengal, 734101",
      fromCoords: { lat: 27.041, lng: 88.2663 },
      to: "Kurseong Hill Town, Darjeeling, West Bengal, 734203",
      toCoords: { lat: 26.8833, lng: 88.2833 },
    },
  ];

  return (
    <div className="bg-[#FFFEFD] rounded-[22px] border border-[#F0E4E9] p-5 shadow-[0_4px_20px_-4px_rgba(110,45,98,0.05)] transition-all hover:shadow-[0_8px_25px_-4px_rgba(110,45,98,0.08)]">
      {/* 1. Header & Regional Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#6E2D62] animate-pulse" />
          <h2 className="text-sm font-bold text-[#302139] tracking-tight">
            Plan A Safer Journey Across West Bengal
          </h2>
          <span className="text-[10px] font-semibold text-[#6E2D62] bg-[#FAF5F2] px-2 py-0.5 rounded-full border border-[#F0E4E9] flex items-center gap-1">
            <Sparkles className="h-2.5 w-2.5" />
            23 Districts &amp; Rural Coverage
          </span>
        </div>

        {mapPickingTarget && (
          <div className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg flex items-center gap-1.5 animate-pulse">
            <Crosshair className="h-3.5 w-3.5 text-amber-600" />
            <span>Click map to set {mapPickingTarget === "from" ? "Origin" : "Destination"}</span>
          </div>
        )}
      </div>

      {/* Quick Regional Presets Carousel */}
      <div className="flex flex-col gap-2 mb-4 border-b border-[#F5EBF0] pb-3.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] no-scrollbar">
          <span className="text-[#817180] font-semibold text-[10px] uppercase tracking-wider shrink-0 mr-1">
            WB Corridors:
          </span>
          {westBengalPresets.map((preset, idx) => (
            <button
              key={`preset-${idx}`}
              type="button"
              onClick={() => {
                setFromValue(preset.from);
                setFromCoords(preset.fromCoords);
                setFromCandidate(null);
                setToValue(preset.to);
                setToCoords(preset.toCoords);
                setToCandidate(null);
                onInvalidateRoute?.();
                toast.success(`Loaded preset: ${preset.label} (${preset.region})`);
              }}
              className="px-2.5 py-1 rounded-full bg-purple-50/80 text-[#6E2D62] border border-purple-200/80 hover:bg-purple-100 font-medium whitespace-nowrap transition cursor-pointer shrink-0"
              title={preset.region}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Main Search Form */}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Row of Origin, Swap & Destination (Stacked on mobile, side-by-side on desktop) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
          {/* FROM INPUT (lg:col-span-5) */}
          <div ref={fromContainerRef} className="lg:col-span-5 relative">
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#817180] flex items-center gap-1.5">
                <span>From (Origin)</span>
                {fromCoords && (
                  <span className="text-[9px] font-semibold text-[#26B875] bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                    Coordinates Confirmed
                  </span>
                )}
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDetectCurrentLocation}
                  disabled={gpsLoading}
                  className="text-[10px] font-bold text-[#6E2D62] hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  title="Use current GPS location"
                >
                  {gpsLoading ? (
                    <Loader2 className="h-3 w-3 animate-spin text-[#6E2D62]" />
                  ) : (
                    <Compass className="h-3 w-3" />
                  )}
                  <span>GPS</span>
                </button>
                {onStartMapPick && (
                  <button
                    type="button"
                    onClick={() => onStartMapPick("from")}
                    className={`text-[10px] font-bold flex items-center gap-1 px-1.5 py-0.5 rounded transition ${
                      mapPickingTarget === "from"
                        ? "bg-amber-100 text-amber-800 border border-amber-300 font-extrabold"
                        : "text-[#6E2D62] hover:bg-purple-50"
                    }`}
                    title="Click on the map to choose starting point"
                  >
                    <Crosshair className="h-3 w-3" />
                    <span>Pick on Map</span>
                  </button>
                )}
              </div>
            </div>

            <div className="relative flex items-center bg-[#FAF5F2] border border-[#F0E4E9] rounded-xl px-3 py-2.5 focus-within:border-[#6E2D62] focus-within:ring-1 focus-within:ring-[#6E2D62] transition-all">
              <MapPin className="h-4 w-4 text-[#26B875] shrink-0 mr-2" strokeWidth={2.4} />
              <input
                type="text"
                value={fromValue}
                onChange={(e) => {
                  setFromValue(e.target.value);
                  setFromCoords(undefined);
                  setFromCandidate(null);
                  setShowFromSuggestions(true);
                  onInvalidateRoute?.();
                }}
                onFocus={() => setShowFromSuggestions(true)}
                placeholder="Enter city, town, village, or station in West Bengal"
                className="w-full bg-transparent text-xs font-semibold text-[#302139] placeholder:text-[#817180] focus:outline-none"
              />
              {fromValue && (
                <button
                  type="button"
                  onClick={() => {
                    setFromValue("");
                    setFromCoords(undefined);
                    setFromCandidate(null);
                    onInvalidateRoute?.();
                  }}
                  className="text-[#817180] hover:text-[#302139] p-0.5 rounded-full mr-1 cursor-pointer"
                  title="Clear origin"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Place Ambiguity / Candidate Dropdown */}
            {showFromSuggestions && fromSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-[#F0E4E9] rounded-xl shadow-xl z-50 overflow-hidden max-h-56 overflow-y-auto">
                <div className="p-1.5 text-[10px] font-bold uppercase tracking-wider text-[#817180] bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                  <span>Select West Bengal Location</span>
                  {isSearchingFrom && (
                    <Loader2 className="h-2.5 w-2.5 animate-spin text-[#6E2D62]" />
                  )}
                </div>
                {fromSuggestions.map((candidate, idx) => (
                  <button
                    key={`from-cand-${candidate.id || idx}`}
                    type="button"
                    onClick={() => {
                      setFromValue(candidate.displayName);
                      setFromCoords({ lat: candidate.lat, lng: candidate.lng });
                      setFromCandidate(candidate);
                      setShowFromSuggestions(false);
                      onInvalidateRoute?.();
                      toast.info(`Selected: ${candidate.name || candidate.displayName}`);
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-[#FAF5F2] border-b border-gray-50 last:border-0 transition flex flex-col gap-0.5 cursor-pointer"
                  >
                    <div className="font-bold text-[#302139] flex items-center justify-between">
                      <span className="truncate">
                        {candidate.name || candidate.displayName.split(",")[0]}
                      </span>
                      {candidate.district && (
                        <span className="text-[10px] font-semibold text-[#6E2D62] bg-purple-50 px-1.5 py-0.2 rounded border border-purple-100 ml-1 shrink-0">
                          {candidate.district}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-500 truncate">
                      {candidate.displayName}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* SWAP BUTTON (lg:col-span-2 flex justify-center) */}
          <div className="lg:col-span-2 flex justify-center pb-1">
            <button
              type="button"
              onClick={handleSwap}
              className="p-2.5 rounded-full border border-[#F0E4E9] bg-white text-[#817180] hover:text-[#6E2D62] hover:bg-[#FAF5F2] hover:border-[#6E2D62] transition shadow-sm cursor-pointer group"
              title="Swap origin and destination"
            >
              <ArrowLeftRight className="h-4 w-4 transition-transform group-hover:rotate-180 duration-300" />
            </button>
          </div>

          {/* TO INPUT (lg:col-span-5) */}
          <div ref={toContainerRef} className="lg:col-span-5 relative">
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#817180] flex items-center gap-1.5">
                <span>To (Destination)</span>
                {toCoords && (
                  <span className="text-[9px] font-semibold text-[#26B875] bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                    Coordinates Confirmed
                  </span>
                )}
              </label>
              {onStartMapPick && (
                <button
                  type="button"
                  onClick={() => onStartMapPick("to")}
                  className={`text-[10px] font-bold flex items-center gap-1 px-1.5 py-0.5 rounded transition ${
                    mapPickingTarget === "to"
                      ? "bg-amber-100 text-amber-800 border border-amber-300 font-extrabold"
                      : "text-[#6E2D62] hover:bg-purple-50"
                  }`}
                  title="Click on the map to choose destination"
                >
                  <Crosshair className="h-3 w-3" />
                  <span>Pick on Map</span>
                </button>
              )}
            </div>

            <div className="relative flex items-center bg-[#FAF5F2] border border-[#F0E4E9] rounded-xl px-3 py-2.5 focus-within:border-[#6E2D62] focus-within:ring-1 focus-within:ring-[#6E2D62] transition-all">
              <MapPin className="h-4 w-4 text-[#F35B63] shrink-0 mr-2" strokeWidth={2.4} />
              <input
                type="text"
                value={toValue}
                onChange={(e) => {
                  setToValue(e.target.value);
                  setToCoords(undefined);
                  setToCandidate(null);
                  setShowToSuggestions(true);
                  onInvalidateRoute?.();
                }}
                onFocus={() => setShowToSuggestions(true)}
                placeholder="Enter destination in West Bengal"
                className="w-full bg-transparent text-xs font-semibold text-[#302139] placeholder:text-[#817180] focus:outline-none"
              />
              {toValue && (
                <button
                  type="button"
                  onClick={() => {
                    setToValue("");
                    setToCoords(undefined);
                    setToCandidate(null);
                    onInvalidateRoute?.();
                  }}
                  className="text-[#817180] hover:text-[#302139] p-0.5 rounded-full mr-1 cursor-pointer"
                  title="Clear destination"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Place Ambiguity / Candidate Dropdown */}
            {showToSuggestions && toSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-[#F0E4E9] rounded-xl shadow-xl z-50 overflow-hidden max-h-56 overflow-y-auto">
                <div className="p-1.5 text-[10px] font-bold uppercase tracking-wider text-[#817180] bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                  <span>Select West Bengal Destination</span>
                  {isSearchingTo && <Loader2 className="h-2.5 w-2.5 animate-spin text-[#6E2D62]" />}
                </div>
                {toSuggestions.map((candidate, idx) => (
                  <button
                    key={`to-cand-${candidate.id || idx}`}
                    type="button"
                    onClick={() => {
                      setToValue(candidate.displayName);
                      setToCoords({ lat: candidate.lat, lng: candidate.lng });
                      setToCandidate(candidate);
                      setShowToSuggestions(false);
                      onInvalidateRoute?.();
                      toast.info(`Selected: ${candidate.name || candidate.displayName}`);
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-[#FAF5F2] border-b border-gray-50 last:border-0 transition flex flex-col gap-0.5 cursor-pointer"
                  >
                    <div className="font-bold text-[#302139] flex items-center justify-between">
                      <span className="truncate">
                        {candidate.name || candidate.displayName.split(",")[0]}
                      </span>
                      {candidate.district && (
                        <span className="text-[10px] font-semibold text-[#6E2D62] bg-purple-50 px-1.5 py-0.2 rounded border border-purple-100 ml-1 shrink-0">
                          {candidate.district}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-500 truncate">
                      {candidate.displayName}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 3. Travel Mode Selection & Submit Button */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          {/* Travel Mode Pills */}
          <div className="flex flex-wrap items-center gap-1.5 bg-[#FAF5F2] p-1 rounded-xl border border-[#F0E4E9]">
            {modes.map((mode) => {
              const active = travelMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    setTravelMode(mode.id);
                    onInvalidateRoute?.();
                    if (mode.id === "transit") {
                      toast.info(
                        "Public transit schedules are unavailable in the road routing engine.",
                      );
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#6E2D62] text-white shadow-sm"
                      : "text-[#817180] hover:text-[#302139] hover:bg-white/80"
                  }`}
                  title={mode.desc}
                >
                  {mode.icon}
                  <span>{mode.label}</span>
                  {mode.id === "transit" && (
                    <span className="text-[9px] bg-amber-100 text-amber-800 px-1 py-0.2 rounded font-normal">
                      Notice
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Action Button: Full width on mobile, auto on desktop */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#6E2D62] to-[#8C4BB1] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-white" />
                <span>Evaluating West Bengal Safety Corridor...</span>
              </>
            ) : (
              <>
                <span>Find Safe Routes</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>

        {travelMode === "transit" && (
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
            <AlertCircle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Public Transit Notice:</strong> Bus, local EMU train, and Kolkata Metro
              timetables are not integrated with the road network engine. For safety incident
              matching along road corridors, please choose <strong>Walking</strong>,{" "}
              <strong>Bicycle</strong>, or <strong>Car</strong>.
            </span>
          </div>
        )}
      </form>
    </div>
  );
};
