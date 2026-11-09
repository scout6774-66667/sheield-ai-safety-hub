import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { AreaSafetyAssessmentCard } from "./safety-intelligence/AreaSafetyAssessmentCard";
import { KeyInsightsCard } from "./safety-intelligence/KeyInsightsCard";
import { CurrentConditionsCard } from "./safety-intelligence/CurrentConditionsCard";
import { SafetyMap } from "./safety-intelligence/SafetyMap";
import { NearbyInsightsPanel } from "./safety-intelligence/NearbyInsightsPanel";
import { RoutePlanner, TravelMode } from "./safety-intelligence/RoutePlanner";
import { RouteComparisonCards } from "./safety-intelligence/RouteComparisonCards";
import { SafetyFactorsCard } from "./safety-intelligence/SafetyFactorsCard";
import {
  getSafetyIntelligenceData,
  planSaferRoute,
  reverseGeocodePlace,
  DEFAULT_SAFETY_FACTOR_WEIGHTS,
} from "@/lib/safety-intelligence.server";
import { getReportedIncidentsForMap } from "@/lib/news-incident-admin.server";
import type { ReportedIncidentMapItem } from "@/lib/incident-extraction-types";
import type {
  SafetyIntelligencePayload,
  NearbyInsight,
  RouteOption,
  TimeFilterOption,
  PlaceCandidate,
  ActiveJourneyResult,
} from "@/lib/safety-intelligence-types";
import { toast } from "sonner";
import {
  MapPin,
  RefreshCw,
  AlertCircle,
  ShieldAlert,
  Info,
  CheckCircle2,
  X,
  Compass,
  Newspaper,
  ExternalLink,
  ChevronRight,
  Shield,
  Clock,
} from "lucide-react";

interface SafetyIntelligenceViewProps {
  dbUser?: unknown;
}

export const SafetyIntelligenceView: React.FC<SafetyIntelligenceViewProps> = () => {
  const [timeFilter, setTimeFilter] = useState<TimeFilterOption>("Current Location");
  const [activeRouteId, setActiveRouteId] = useState<string>("fastest-baseline");
  const [isPlanningRoute, setIsPlanningRoute] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isStale, setIsStale] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [showDataQualityModal, setShowDataQualityModal] = useState<boolean>(false);
  const [activeCoords, setActiveCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedAreaName, setSelectedAreaName] = useState<string>("Salt Lake, Sector V, Kolkata");
  const [activeJourney, setActiveJourney] = useState<ActiveJourneyResult | null>(null);
  const [selectedEndpoints, setSelectedEndpoints] = useState<{
    from?: { name: string; lat: number; lng: number } | null;
    to?: { name: string; lat: number; lng: number } | null;
  }>({});
  const [nearbyCenter, setNearbyCenter] = useState<{ name: string; lat: number; lng: number }>({
    name: "Salt Lake, Sector V, Kolkata",
    lat: 22.5735,
    lng: 88.4331,
  });

  const handleInvalidateRoute = useCallback(() => {
    setActiveJourney(null);
    setData((prev) => ({ ...prev, routes: [] }));
    setJourneyResult(null);
  }, []);

  // Lifecycle & Concurrency Refs for Real-time Refresh
  const isFetchingRef = React.useRef<boolean>(false);
  const isPageVisibleRef = React.useRef<boolean>(true);
  const lastFetchedAtRef = React.useRef<number>(Date.now());
  const abortControllerRef = React.useRef<AbortController | null>(null);

  // Initial state structure
  const [data, setData] = useState<SafetyIntelligencePayload>({
    areaAssessment: {
      score: null,
      maxScore: 100,
      status: "Moderate Safe",
      statusColor: "#26B875",
      locationName: "Salt Lake, Sector V, Kolkata",
      latitude: 22.5735,
      longitude: 88.4331,
      geographicLevel: "METROPOLITAN",
      supportingText: "Evaluating real-time safety telemetry...",
      updatedAgo: "Connecting...",
      calculatedAt: null,
      methodologyVersion: "v2.2.0-contextual",
      isDemonstration: false,
    },
    keyInsights: [],
    currentConditions: {
      temperature: null,
      conditionText: "Connecting to meteorological station...",
      weatherCode: null,
      iconName: "cloud-sun",
      rainChance: "Measuring...",
      rainProbability: null,
      visibility: "Measuring...",
      visibilityMeters: null,
      traffic: "Checking traffic sensors...",
      trafficStatus: "unavailable",
      trafficProvider: "Unconfigured (Requires commercial sensor telemetry)",
      updatedAgo: "Loading...",
      fetchedAt: null,
      observedAt: null,
      availability: "partial",
      provider: "Open-Meteo",
    },
    nearbyInsights: [],
    routes: [],
    factorWeights: DEFAULT_SAFETY_FACTOR_WEIGHTS,
    dataQuality: {
      availability: "available",
      missingSources: [],
      limitations: [
        "Historical records reflect metropolitan/district aggregate resolution (NCRB).",
        "Community reports depend on commuter participation.",
      ],
      lastAssessedAt: new Date().toISOString(),
    },
    userLocation: {
      name: "Salt Lake, Sector V, Kolkata",
      coordinates: { lat: 22.5735, lng: 88.4331 },
    },
    mapFeatures: {
      markers: [],
      heatPoints: [],
      safeZonesCount: 0,
      incidentCount: 0,
      lightingIssueCount: 0,
      transitStopCount: 0,
    },
  });

  // Load live safety data from server function with concurrency guards and stale handling
  const loadData = useCallback(
    async (
      filter: TimeFilterOption = timeFilter,
      coords = activeCoords,
      areaName = selectedAreaName,
      isBackgroundRefresh = false,
    ) => {
      // Prevent overlapping concurrent requests
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;

      if (!isBackgroundRefresh) {
        setError(null);
      }

      // Abort previous in-flight request if present
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();

      try {
        const queryPayload: {
          timeFilter: TimeFilterOption;
          areaName: string;
          lat?: number;
          lng?: number;
        } = {
          timeFilter: filter,
          areaName,
        };
        if (coords) {
          queryPayload.lat = coords.lat;
          queryPayload.lng = coords.lng;
        }

        const res = await getSafetyIntelligenceData({ data: queryPayload });
        if (res) {
          setData(res);
          setIsStale(false);
          lastFetchedAtRef.current = Date.now();
          if (res.routes && res.routes.length > 0) {
            setActiveRouteId((prev) => (prev ? prev : res.routes[0].id));
          }
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        console.warn("Safety intelligence fetch notice:", msg);

        if (isBackgroundRefresh) {
          // In background auto-refresh: retain previous valid data and flag stale indicator
          setIsStale(true);
        } else {
          setError(msg || "Failed to retrieve safety intelligence data.");
          toast.error("Could not fetch real-time intelligence data. Please retry.");
        }
      } finally {
        isFetchingRef.current = false;
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [timeFilter, activeCoords, selectedAreaName],
  );

  // Initial fetch
  useEffect(() => {
    loadData(timeFilter, activeCoords, selectedAreaName, false);
  }, [timeFilter, activeCoords, selectedAreaName, loadData]);

  // Real-time Refresh: Page Visibility and Bounded Interval Polling (60s)
  useEffect(() => {
    // 1. Visibility listener: pause when tab hidden; immediate refresh on resume if stale
    const handleVisibilityChange = () => {
      const isVisible = !document.hidden;
      isPageVisibleRef.current = isVisible;
      if (isVisible && Date.now() - lastFetchedAtRef.current > 60000) {
        loadData(timeFilter, activeCoords, selectedAreaName, true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    // 2. 60-second polling interval while page is active
    const intervalId = setInterval(() => {
      if (isPageVisibleRef.current && !isFetchingRef.current) {
        loadData(timeFilter, activeCoords, selectedAreaName, true);
      }
    }, 60000);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      clearInterval(intervalId);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [timeFilter, activeCoords, selectedAreaName, loadData]);

  // Stage 2: Reported Safety News Incidents
  const [reportedIncidents, setReportedIncidents] = useState<ReportedIncidentMapItem[]>([]);
  const [selectedReportedIncidentId, setSelectedReportedIncidentId] = useState<string | null>(null);
  const [newsCategoryFilter, setNewsCategoryFilter] = useState("ALL");
  const [newsRecencyFilter, setNewsRecencyFilter] = useState<"ALL" | "RECENT_30" | "RECENT_90">(
    "RECENT_90",
  );
  const [isReportedLoading, setIsReportedLoading] = useState(false);
  const [journeyResult, setJourneyResult] = useState<any>(null);
  const routeSearchSequenceRef = useRef(0);

  const loadReportedIncidents = useCallback(async () => {
    try {
      setIsReportedLoading(true);
      const maxAgeDays =
        newsRecencyFilter === "RECENT_30" ? 30 : newsRecencyFilter === "RECENT_90" ? 90 : 0;
      const items = await getReportedIncidentsForMap({
        data: {
          category: newsCategoryFilter !== "ALL" ? newsCategoryFilter : undefined,
          maxAgeDays,
        },
      });
      setReportedIncidents(items || []);
    } catch (err: any) {
      console.warn("Notice: Failed to fetch reported map incidents:", err?.message || err);
    } finally {
      setIsReportedLoading(false);
    }
  }, [newsCategoryFilter, newsRecencyFilter]);

  useEffect(() => {
    loadReportedIncidents();
  }, [loadReportedIncidents]);

  const localityIncidents = useMemo(
    () => reportedIncidents.filter((i) => i.precision === "LOCALITY" || i.precision === "UNKNOWN"),
    [reportedIncidents],
  );

  const regionalAdvisories = useMemo(
    () =>
      reportedIncidents.filter(
        (i) => i.precision === "CITY" || i.precision === "DISTRICT" || i.precision === "STATE",
      ),
    [reportedIncidents],
  );

  // Handle browser geolocation detection
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    toast.info("Requesting your device GPS location...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setActiveCoords(coords);
        setSelectedAreaName("Current Location");
        toast.success(`Location detected: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`);
        setIsLoading(true);
        await loadData(timeFilter, coords, "Current Location");
      },
      (geoError) => {
        console.warn("Geolocation permission notice:", geoError.message);
        toast.info(
          "Location permission not granted or unavailable. Defaulting to Kolkata metropolitan corridor.",
        );
      },
      { timeout: 8000, maximumAge: 60000, enableHighAccuracy: false },
    );
  };

  // Time filter switching handler with live server evaluation
  const handleTimeFilterChange = async (filter: TimeFilterOption) => {
    setTimeFilter(filter);
    setIsRefreshing(true);
    await loadData(filter);
    if (filter === "Day") {
      toast.success("Loaded daytime safety intelligence profile");
    } else if (filter === "Night") {
      toast.info("Loaded night-time safety intelligence profile with temporal risk multiplier");
    } else if (filter === "Week") {
      toast.info("Loaded 7-day safety intelligence rolling trends");
    } else if (filter === "Current Location") {
      handleDetectLocation();
    } else {
      toast.success("Loaded safety intelligence profile");
    }
  };

  // Safe Route Calculation Handler with Race-Condition Guard & Stage 3 Advisory Integration
  const [mapPickingTarget, setMapPickingTarget] = useState<"from" | "to" | null>(null);
  const [mapPickedLocation, setMapPickedLocation] = useState<{
    target: "from" | "to";
    candidate: PlaceCandidate;
  } | null>(null);

  const handleStartMapPick = (target: "from" | "to") => {
    setMapPickingTarget(target);
    toast.info(`Click anywhere on the map to set ${target === "from" ? "Origin" : "Destination"}`);
  };

  const handleCancelMapPick = () => {
    setMapPickingTarget(null);
  };

  const handlePickMapLocation = async (
    target: "from" | "to",
    coords: { lat: number; lng: number },
  ) => {
    setMapPickingTarget(null);
    try {
      const resolved = await reverseGeocodePlace({ data: coords });
      if (resolved) {
        setMapPickedLocation({ target, candidate: resolved });
        toast.success(
          `Selected ${target === "from" ? "Origin" : "Destination"} on map: ${resolved.name || "Custom point"}`,
        );
      }
    } catch (err) {
      console.warn("Map pick reverse geocode notice:", err);
      setMapPickedLocation({
        target,
        candidate: {
          name: "Map Location",
          displayName: `[Map Selected] Location (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`,
          lat: coords.lat,
          lng: coords.lng,
          type: "map_pin",
          isMapSelected: true,
        },
      });
    }
  };

  const handlePlanRoute = async ({
    from,
    to,
    mode,
    fromCoords,
    toCoords,
  }: {
    from: string;
    to: string;
    mode: TravelMode;
    fromCoords?: { lat: number; lng: number };
    toCoords?: { lat: number; lng: number };
  }) => {
    setIsPlanningRoute(true);
    // Explicitly invalidate previous route while calculating new route
    setActiveJourney(null);
    setData((prev) => ({ ...prev, routes: [] }));
    const currentSeq = ++routeSearchSequenceRef.current;

    try {
      const res = await planSaferRoute({
        data: { from, to, travelMode: mode, fromCoords, toCoords },
      });

      // Ignore stale responses if user triggered another search in the meantime
      if (currentSeq !== routeSearchSequenceRef.current) return;

      if (res && res.routes && res.routes.length > 0) {
        setJourneyResult(res);
        const preferredId =
          (res as any).recommendedRouteId || (res as any).fastestRouteId || res.routes[0].id;

        const authoritativeJourney: ActiveJourneyResult = {
          requestId: (res as any).requestId || `req_${Date.now()}_${currentSeq}`,
          origin: {
            name: from,
            displayName: (res as any).resolvedFrom?.displayName || from,
            lat:
              (res as any).resolvedFrom?.lat ||
              fromCoords?.lat ||
              (res.routes[0].geometry ? res.routes[0].geometry[0][1] : 22.57),
            lng:
              (res as any).resolvedFrom?.lng ||
              fromCoords?.lng ||
              (res.routes[0].geometry ? res.routes[0].geometry[0][0] : 88.36),
          },
          destination: {
            name: to,
            displayName: (res as any).resolvedTo?.displayName || to,
            lat:
              (res as any).resolvedTo?.lat ||
              toCoords?.lat ||
              (res.routes[0].geometry
                ? res.routes[0].geometry[res.routes[0].geometry.length - 1][1]
                : 22.55),
            lng:
              (res as any).resolvedTo?.lng ||
              toCoords?.lng ||
              (res.routes[0].geometry
                ? res.routes[0].geometry[res.routes[0].geometry.length - 1][0]
                : 88.35),
          },
          travelMode: mode,
          routes: res.routes as RouteOption[],
          activeRouteId: preferredId,
          fastestRouteId: (res as any).fastestRouteId || res.routes[0].id,
          recommendedRouteId: preferredId,
          tradeoffExplanation: (res as any).tradeoffExplanation,
          regionalAdvisories: (res as any).regionalAdvisories,
          incidentServiceStatus: (res as any).incidentServiceStatus,
          incidentServiceNotice: (res as any).incidentServiceNotice,
          calculatedAt: new Date().toISOString(),
        };

        setActiveJourney(authoritativeJourney);
        setData((prev) => ({
          ...prev,
          routes: res.routes as RouteOption[],
        }));
        setActiveRouteId(preferredId);

        // Requirement 6: Default Nearby Insights to selected journey origin
        const originCoord = {
          lat: authoritativeJourney.origin.lat,
          lng: authoritativeJourney.origin.lng,
        };
        const originName = authoritativeJourney.origin.displayName;
        setNearbyCenter({
          name: originName,
          lat: originCoord.lat,
          lng: originCoord.lng,
        });

        // Trigger area evaluation and nearby insights for the origin locality
        loadData(timeFilter, originCoord, originName, true);

        toast.success(
          `Found ${res.routes.length} real route alternative(s) for ${mode}. ${(res as any).tradeoffExplanation || ""}`,
        );
      } else {
        setActiveJourney(null);
        setJourneyResult(res);
        setData((prev) => ({ ...prev, routes: [] }));
        const explanation =
          res?.tradeoffExplanation || "No navigable routes found for the given locations.";
        if (res?.transitUnavailable) {
          toast.warning(explanation);
        } else {
          toast.error(explanation);
        }
      }
    } catch (err: unknown) {
      if (currentSeq !== routeSearchSequenceRef.current) return;
      setActiveJourney(null);
      setData((prev) => ({ ...prev, routes: [] }));
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(msg || "Failed to calculate route safety");
    } finally {
      if (currentSeq === routeSearchSequenceRef.current) {
        setIsPlanningRoute(false);
      }
    }
  };

  const handleSelectInsight = (insight: NearbyInsight) => {
    toast.info(`Inspecting: ${insight.title} (${insight.location}) — ${insight.severity}`);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Page Title & Time Filters Row */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-serif text-2xl md:text-3xl lg:text-[32px] font-bold text-[#54204E] tracking-tight">
              Safety Intelligence
            </h2>

            {/* Data Quality & Methodology Pill */}
            <button
              onClick={() => setShowDataQualityModal(true)}
              className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-tight transition cursor-pointer ${
                data.dataQuality.availability === "available"
                  ? "bg-[#E8F8F0] text-[#26B875] border border-[#C6EFD9] hover:bg-[#D4F4E4]"
                  : data.dataQuality.availability === "partial"
                    ? "bg-[#FEF7EA] text-[#D97706] border border-[#FDE68A] hover:bg-[#FDF0D5]"
                    : "bg-[#FDECEE] text-[#F35B63] border border-[#FAD4D8] hover:bg-[#FCD8DC]"
              }`}
            >
              {data.dataQuality.availability === "available" ? (
                <CheckCircle2 className="h-3 w-3" />
              ) : (
                <Info className="h-3 w-3" />
              )}
              <span>{data.dataQuality.availability}</span>
            </button>
          </div>

          <p className="text-xs md:text-sm text-[#817180] mt-1 leading-normal">
            Understand your surroundings with real-time data, community insights and AI-powered
            safety analysis.
          </p>
        </div>

        {/* Right Toolbar Controls: Geolocation button + Time Filters */}
        <div className="flex flex-wrap items-center gap-2 self-start lg:self-center shrink-0">
          <button
            onClick={handleDetectLocation}
            title="Detect GPS Location"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white text-[#6E2D62] border border-[#F0E4E9] hover:bg-[#FDF4F7] shadow-xs cursor-pointer transition"
          >
            <Compass className="h-3.5 w-3.5 text-[#6E2D62]" />
            <span>Detect GPS</span>
          </button>

          <button
            onClick={() => {
              setIsRefreshing(true);
              loadData();
            }}
            title="Refresh Data"
            disabled={isRefreshing}
            className="p-1.5 rounded-full border border-[#F0E4E9] bg-white text-[#6E2D62] hover:bg-[#FDF4F7] shadow-xs cursor-pointer transition disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
          </button>

          {/* Time Filters Group */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {(["Current Location", "Day", "Night", "Week", "Custom"] as TimeFilterOption[]).map(
              (opt) => {
                const isActive = timeFilter === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => handleTimeFilterChange(opt)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#6E2D62] text-white shadow-xs"
                        : "bg-white text-[#6E2D62] border border-[#F0E4E9] hover:bg-[#FDF4F7]"
                    }`}
                  >
                    {opt}
                  </button>
                );
              },
            )}
          </div>
        </div>
      </div>

      {/* Error Banner with Retry */}
      {error && (
        <div className="bg-[#FEF2F2] border border-[#FCA5A5] rounded-2xl p-4 flex items-center justify-between text-xs text-[#991B1B]">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => loadData()}
            className="font-bold underline hover:text-[#7F1D1D] ml-3 cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* 2. Top Summary Cards (Row of 3 cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <AreaSafetyAssessmentCard
          data={data.areaAssessment}
          isStale={isStale}
          isRefreshing={isRefreshing}
          onInfoClick={() => setShowDataQualityModal(true)}
        />
        <KeyInsightsCard
          insights={data.keyInsights}
          onInsightClick={(insight) => toast.info(`Inspecting: ${insight.title}`)}
        />
        <CurrentConditionsCard data={data.currentConditions} />
      </div>

      {/* 3. Main Center Row: Safety Map (Left ~68%) + Nearby Insights (Right ~32%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8">
          <SafetyMap
            activeRouteId={activeRouteId}
            onSelectRoute={(id) => setActiveRouteId(id)}
            mapFeatures={data.mapFeatures}
            routes={activeJourney?.routes || data.routes}
            activeJourney={activeJourney}
            selectedEndpoints={selectedEndpoints}
            userLocation={{
              name: nearbyCenter.name,
              coordinates: { lat: nearbyCenter.lat, lng: nearbyCenter.lng },
            }}
            reportedIncidents={localityIncidents}
            selectedReportedIncidentId={selectedReportedIncidentId || undefined}
            onSelectReportedIncident={(id) => setSelectedReportedIncidentId(id)}
            mapPickingTarget={mapPickingTarget}
            onCancelMapPick={handleCancelMapPick}
            onPickMapLocation={handlePickMapLocation}
          />
        </div>
        <div className="lg:col-span-4">
          <NearbyInsightsPanel
            insights={data.nearbyInsights}
            locationName={nearbyCenter.name}
            onSelectInsight={handleSelectInsight}
          />
        </div>
      </div>

      {/* 3B. Reported News Intelligence: Confirmed & Reviewed Safety Reports */}
      <div className="bg-[#FFFEFD] rounded-[22px] border border-[#F0E4E9] shadow-[0_4px_20px_-4px_rgba(110,45,98,0.05)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0E4E9] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-purple-50 text-[#6E2D62] flex items-center justify-center border border-purple-200">
              <Newspaper className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-bold text-sm text-[#54204E]">
                  Verified Safety News Reporting
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F8F0] text-[#26B875] border border-[#C6EFD9]">
                  {reportedIncidents.length} Confirmed
                </span>
                {localityIncidents.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-[#6E2D62] border border-purple-200">
                    {localityIncidents.length} on Map
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#817180] mt-0.5">
                Incidents extracted from verified press coverage, independently geocoded and
                confirmed by administrators.
              </p>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={newsCategoryFilter}
              onChange={(e) => setNewsCategoryFilter(e.target.value)}
              className="text-xs bg-white border border-[#F0E4E9] rounded-xl px-2.5 py-1.5 font-medium text-[#54204E] focus:outline-hidden focus:ring-1 focus:ring-[#6E2D62]"
            >
              <option value="ALL">All Categories</option>
              <option value="SEXUAL_ASSAULT">Sexual Assault</option>
              <option value="HARASSMENT_STALKING">Harassment &amp; Stalking</option>
              <option value="DOMESTIC_DOWRY">Domestic &amp; Dowry</option>
              <option value="KIDNAPPING_TRAFFICKING">Kidnapping &amp; Trafficking</option>
              <option value="HOMICIDE_VIOLENCE">Homicide &amp; Violence</option>
              <option value="CYBER_HARASSMENT">Cyber Harassment</option>
              <option value="OTHER">Other Incidents</option>
            </select>

            <div className="flex items-center gap-1 bg-[#FAF5F2] p-0.5 rounded-xl border border-[#F0E4E9]">
              {(
                [
                  { id: "RECENT_30", label: "Last 30 Days" },
                  { id: "RECENT_90", label: "Last 90 Days" },
                  { id: "ALL", label: "All Time" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  onClick={() => setNewsRecencyFilter(f.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    newsRecencyFilter === f.id
                      ? "bg-[#6E2D62] text-white shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => loadReportedIncidents()}
              disabled={isReportedLoading}
              className="p-1.5 rounded-xl border border-[#F0E4E9] bg-white text-[#6E2D62] hover:bg-[#FDF4F7] cursor-pointer disabled:opacity-50"
              title="Refresh News Incidents"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isReportedLoading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Regional Broad Advisories (City / District / State) */}
        {regionalAdvisories.length > 0 && (
          <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200 text-xs space-y-2">
            <div className="flex items-center gap-2 text-blue-900 font-bold">
              <Info className="h-4 w-4 text-blue-700 shrink-0" />
              <span>Regional City-Wide Advisories (Not pinned to specific street locations):</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {regionalAdvisories.map((adv) => (
                <div
                  key={adv.id}
                  className="bg-white p-2.5 rounded-lg border border-blue-100 text-[11px] space-y-1"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-[#6E2D62] uppercase text-[9px] px-1.5 py-0.2 bg-purple-50 rounded-md">
                      {adv.categoryLabel}
                    </span>
                    <span className="text-gray-400 text-[10px]">
                      {adv.incidentDateStart
                        ? `Occurred ${new Date(adv.incidentDateStart).toLocaleDateString()}`
                        : `Published ${new Date(adv.articlePublishedAt).toLocaleDateString()}`}
                    </span>
                  </div>
                  <p className="text-gray-800 font-medium line-clamp-2">{adv.summary}</p>
                  <div className="flex items-center justify-between pt-1 border-t border-gray-100 text-[10px]">
                    <span className="text-blue-800 font-semibold">
                      {adv.displayLocation} (City-wide notification)
                    </span>
                    <a
                      href={adv.primarySourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#6E2D62] hover:underline flex items-center gap-0.5 font-bold"
                    >
                      <span>{adv.primarySourceName}</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Locality Incident Grid */}
        {localityIncidents.length === 0 ? (
          <div className="p-6 text-center text-xs text-gray-500 bg-[#FAF5F2] rounded-xl border border-[#F0E4E9]">
            <p>
              No verified locality-level incidents found for the selected category and timeframe.
            </p>
            <p className="text-[11px] text-gray-400 mt-1">
              Administrators review and confirm new reported incidents as articles are ingested.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {localityIncidents.map((inc) => {
              const isSelected = selectedReportedIncidentId === inc.id;
              return (
                <div
                  key={inc.id}
                  onClick={() => {
                    setSelectedReportedIncidentId(inc.id);
                    toast.info(`Focused map on: ${inc.displayLocation}`);
                  }}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                    isSelected
                      ? "bg-purple-50/70 border-[#6E2D62] shadow-sm ring-1 ring-[#6E2D62]"
                      : "bg-white border-[#F0E4E9] hover:border-[#6E2D62]/40"
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-purple-50 text-[#6E2D62] border border-purple-200">
                        {inc.categoryLabel}
                      </span>
                      <span className="text-[10px] text-gray-400">
                        {inc.incidentDateStart
                          ? new Date(inc.incidentDateStart).toLocaleDateString()
                          : `Pub. ${new Date(inc.articlePublishedAt).toLocaleDateString()}`}
                      </span>
                    </div>

                    <h4 className="font-bold text-xs text-[#54204E] line-clamp-2 leading-snug">
                      {inc.summary}
                    </h4>

                    <div className="flex items-center gap-1 text-[11px] text-[#817180]">
                      <MapPin className="h-3 w-3 text-[#6E2D62] shrink-0" />
                      <span className="font-medium truncate">{inc.displayLocation}</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px]">
                    <span className="text-gray-500 font-medium">
                      Source: {inc.primarySourceName}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedReportedIncidentId(inc.id);
                        toast.info(`Inspecting ${inc.displayLocation} on map`);
                      }}
                      className="font-bold text-[#6E2D62] hover:underline flex items-center gap-0.5"
                    >
                      <span>Locate</span>
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Legal & Safety Disclosure */}
        <div className="p-3 bg-[#FAF5F2] rounded-xl border border-[#F0E4E9] text-[10px] text-gray-600 leading-relaxed flex items-start gap-2">
          <Info className="h-3.5 w-3.5 text-[#6E2D62] shrink-0 mt-0.5" />
          <span>
            <strong>Safety &amp; Legal Notice:</strong> News reporting provides incomplete coverage
            and an absence of reports does not establish safety. Reports reflect official
            allegations or news reporting under administrative review, not judicial convictions. All
            coordinates indicate confirmed approximate localities, not exact crime scenes.
          </span>
        </div>
      </div>

      {/* 4. Plan A Safer Route Card (Full Width) */}
      <RoutePlanner
        initialFrom=""
        initialTo=""
        onPlanRoute={handlePlanRoute}
        isLoading={isPlanningRoute}
        onStartMapPick={handleStartMapPick}
        mapPickingTarget={mapPickingTarget}
        mapPickedLocation={mapPickedLocation}
        onInvalidateRoute={handleInvalidateRoute}
        onEndpointsChange={setSelectedEndpoints}
      />

      {/* 5. Bottom Row: Route Comparison (Left ~68%) + Factors Affecting Safety Score (Right ~32%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8">
          <RouteComparisonCards
            routes={activeJourney?.routes || data.routes}
            activeRouteId={activeRouteId}
            onSelectRoute={(id) => {
              setActiveRouteId(id);
              const selected = (activeJourney?.routes || data.routes).find((r) => r.id === id);
              toast.success(`Selected ${selected?.title || id}`);
            }}
            onSelectIncident={(id) => {
              setSelectedReportedIncidentId(id);
              toast.info(`Focused on incident report #${id.slice(0, 8)} on map`);
            }}
            selectedIncidentId={selectedReportedIncidentId}
            tradeoffExplanation={
              activeJourney?.tradeoffExplanation || journeyResult?.tradeoffExplanation
            }
            incidentServiceStatus={
              activeJourney?.incidentServiceStatus || journeyResult?.incidentServiceStatus
            }
            incidentServiceNotice={
              activeJourney?.incidentServiceNotice || journeyResult?.incidentServiceNotice
            }
          />
        </div>
        <div className="lg:col-span-4">
          <SafetyFactorsCard factors={data.factorWeights} />
        </div>
      </div>

      {/* 6. Data Quality, Provenance & Methodology Modal */}
      {showDataQualityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full border border-[#F0E4E9] shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#F0E4E9] pb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-[#6E2D62]" />
                <h4 className="font-serif font-bold text-lg text-[#54204E]">
                  Safety Intelligence Governance
                </h4>
              </div>
              <button
                onClick={() => setShowDataQualityModal(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#302139]">
              <div className="bg-[#FAF5F2] p-3 rounded-xl space-y-1">
                <div className="font-bold text-[#54204E] flex items-center justify-between">
                  <span>Methodology Version</span>
                  <span className="font-mono text-[#8C4BB1]">
                    {data.areaAssessment.methodologyVersion}
                  </span>
                </div>
                <p className="text-[11px] text-[#817180]">
                  Multi-Factor Contextual Heuristic Score calibrated against municipal,
                  meteorological, and community indicators.
                </p>
              </div>

              <div>
                <h5 className="font-bold text-[#54204E] mb-1.5">Data Sources & Provenance</h5>
                <ul className="space-y-1.5 text-[11px] text-[#817180]">
                  <li className="flex items-start gap-1.5">
                    <span className="text-[#26B875] font-bold">✓</span>
                    <span>
                      <strong className="text-[#302139]">Historical Crime:</strong> National Crime
                      Records Bureau (NCRB) Crime in India (CII) & Crime Against Women reports
                      (Metropolitan & District aggregates).
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[#26B875] font-bold">✓</span>
                    <span>
                      <strong className="text-[#302139]">Community Network:</strong> SHEield
                      Community Safety Network with time-decay and dispute resolution weighting.
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[#26B875] font-bold">✓</span>
                    <span>
                      <strong className="text-[#302139]">Weather & Environment:</strong> Open-Meteo
                      Global WMO Meteorological Observations.
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-[#26B875] font-bold">✓</span>
                    <span>
                      <strong className="text-[#302139]">Routing Engine:</strong> Open Source
                      Routing Machine (OSRM) with corridor safety heuristics.
                    </span>
                  </li>
                </ul>
              </div>

              {data.dataQuality.missingSources.length > 0 && (
                <div className="bg-[#FFFBEB] border border-[#FDE68A] p-2.5 rounded-xl text-[11px] text-[#92400E]">
                  <strong>Unavailable Sources:</strong>
                  <ul className="list-disc pl-4 mt-0.5 space-y-0.5">
                    {data.dataQuality.missingSources.map((ms, idx) => (
                      <li key={idx}>{ms}</li>
                    ))}
                  </ul>
                </div>
              )}

              {data.dataQuality.limitations.length > 0 && (
                <div>
                  <h5 className="font-bold text-[#54204E] mb-1">
                    Important Disclaimers & Limitations
                  </h5>
                  <ul className="list-disc pl-4 space-y-1 text-[11px] text-[#817180]">
                    {data.dataQuality.limitations.map((lim, idx) => (
                      <li key={idx}>{lim}</li>
                    ))}
                    <li>
                      An explicit SOS emergency workflow triggers dispatch independently of this
                      score.
                    </li>
                  </ul>
                </div>
              )}
            </div>

            <button
              onClick={() => setShowDataQualityModal(false)}
              className="w-full bg-[#6E2D62] text-white py-2.5 rounded-xl text-xs font-semibold hover:bg-[#54204E] transition cursor-pointer"
            >
              I Understand
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
