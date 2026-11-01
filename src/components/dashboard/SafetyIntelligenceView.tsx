import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Cloud,
  CloudLightning,
  CloudRain,
  Eye,
  Flame,
  Map as MapIcon,
  MapPin,
  Navigation,
  RefreshCw,
  Shield,
  ShieldAlert,
  Train,
  Users,
  WifiOff,
} from "lucide-react";
import { getSafetyIntelligenceData } from "@/lib/safety-intelligence.server";

type SafetyData = Awaited<ReturnType<typeof getSafetyIntelligenceData>>;
type Layer = "Safety Map" | "Crime Heatmap" | "Safe Zones" | "Public Transport" | "Lighting";

const layers: { label: Layer; icon: typeof MapIcon; available: boolean }[] = [
  { label: "Safety Map", icon: MapIcon, available: true },
  { label: "Crime Heatmap", icon: Flame, available: false },
  { label: "Safe Zones", icon: Shield, available: false },
  { label: "Public Transport", icon: Train, available: false },
  { label: "Lighting", icon: Eye, available: false },
];

function formatDistance(km: number) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

function formatAge(iso: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.floor(hours / 24)} d ago`;
}

export function SafetyIntelligenceView() {
  const [data, setData] = useState<SafetyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [layer, setLayer] = useState<Layer>("Safety Map");
  const [filter, setFilter] = useState<"All" | "Incidents" | "Safe Zones" | "Transport">("All");
  const [location, setLocation] = useState({ lat: 22.5726, lng: 88.3639 });
  const [locationLabel, setLocationLabel] = useState("Kolkata, West Bengal");

  const loadData = useCallback(async (coords = location) => {
    setRefreshing(true);
    setError(null);
    try {
      const result = await getSafetyIntelligenceData({
        data: { lat: coords.lat, lng: coords.lng, radiusKm: 5 },
      });
      setData(result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load safety intelligence.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [location]);

  useEffect(() => {
    void loadData();
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void loadData();
    }, 120_000);
    const onVisibility = () => {
      if (document.visibilityState === "visible") void loadData();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [loadData]);

  const detectGps = () => {
    if (!navigator.geolocation) {
      setError("This browser does not support location detection.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = { lat: position.coords.latitude, lng: position.coords.longitude };
        setLocation(coords);
        setLocationLabel("Current location");
        void loadData(coords);
      },
      () => setError("Location permission was denied or the current location could not be detected."),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  };

  const mapUrl = useMemo(() => {
    const delta = 0.035;
    const bbox = [
      location.lng - delta,
      location.lat - delta,
      location.lng + delta,
      location.lat + delta,
    ].join("%2C");
    return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${location.lat}%2C${location.lng}`;
  }, [location]);

  const visibleReports = useMemo(() => {
    const reports = data?.reports ?? [];
    if (filter === "Safe Zones") return reports.filter((report) => /SAFE_HAVEN/i.test(report.category));
    if (filter === "Transport") return reports.filter((report) => /TRANSPORT/i.test(report.category));
    if (filter === "Incidents") return reports.filter((report) => !/SAFE_HAVEN/i.test(report.category));
    return reports;
  }, [data, filter]);

  const weather = data?.weather;
  const score = data?.assessment.score;
  const weatherDescription = weather?.description;
  const weatherIcon = /thunderstorm/i.test(weatherDescription ?? "")
    ? CloudLightning
    : /rain|drizzle/i.test(weatherDescription ?? "")
      ? CloudRain
      : Cloud;
  const WeatherIcon = weatherIcon;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-4xl font-bold text-[#5B2453]">Safety Intelligence</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> BACKEND CONNECTED
            </span>
          </div>
          <p className="mt-2 max-w-2xl text-base text-[#8B7A88]">
            Understand your surroundings with available community observations and current conditions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={detectGps} className="inline-flex items-center gap-2 rounded-full border border-[#F0E0E8] bg-white px-4 py-2.5 text-sm font-semibold text-[#713366] shadow-sm hover:bg-[#FFF4F8]">
            <Navigation className="h-4 w-4" /> Detect GPS
          </button>
          <button aria-label="Refresh safety data" onClick={() => void loadData()} disabled={refreshing} className="rounded-full border border-[#F0E0E8] bg-white p-2.5 text-[#713366] shadow-sm hover:bg-[#FFF4F8] disabled:opacity-50">
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>
          <span className="rounded-full bg-[#6D2E5B] px-4 py-2.5 text-sm font-semibold text-white">{locationLabel}</span>
          <span className="rounded-full border border-[#F0E0E8] bg-white px-4 py-2.5 text-sm font-semibold text-[#713366]">Day / Night / Week</span>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="flex-1">{error}</div>
          <button className="font-semibold underline" onClick={() => void loadData()}>Retry</button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <section className="rounded-[28px] border border-[#F0E0E8] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#5B2453]"><Shield className="h-5 w-5" /> Area Safety Assessment</h2>
            <span className="rounded-full bg-[#F9EDF4] px-3 py-1 text-xs font-semibold text-[#9954B7]">{refreshing ? "Refreshing…" : "Live query"}</span>
          </div>
          <div className="mt-8 flex items-center gap-5">
            <div className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full border-[10px] border-[#F3E8EE]">
              <div className="text-center">
                <div className="text-4xl font-bold text-[#5B2453]">{loading ? "…" : score ?? "—"}</div>
                <div className="text-sm text-[#8B7A88]">/100</div>
              </div>
            </div>
            <div className="min-w-0">
              <div className="font-bold text-emerald-600">{score === null || score === undefined ? "Assessment unavailable" : data?.assessment.status}</div>
              <div className="mt-1 font-semibold text-[#382C3A]">{locationLabel}</div>
              <p className="mt-2 text-sm leading-5 text-[#8B7A88]">{data?.assessment.explanation ?? "Loading available safety data…"}</p>
              <span className="mt-2 inline-block rounded bg-[#F9F2F5] px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#8B7A88]">Historical baseline not connected</span>
            </div>
          </div>
        </section>

        <section className="rounded-[28px] border border-[#F0E0E8] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#5B2453]">Key Insights</h2>
            <span className="rounded-full bg-[#F9EDF4] px-3 py-1 text-xs font-semibold text-[#9954B7]">{data?.insights.length ?? 0} available</span>
          </div>
          <div className="mt-5 space-y-4">
            {(data?.insights ?? []).length === 0 && !loading ? (
              <p className="rounded-xl bg-[#FFF8F6] p-4 text-sm text-[#8B7A88]">No supported insights are available for this location yet.</p>
            ) : (data?.insights ?? []).map((insight) => (
              <div key={insight.id} className="flex items-start gap-3 rounded-xl p-2">
                <span className={`mt-0.5 rounded-full p-2 ${insight.severity === "warning" ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"}`}>
                  <AlertTriangle className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#382C3A]">{insight.title}</p>
                  <p className="mt-1 text-xs leading-5 text-[#8B7A88]">{insight.description}</p>
                  <p className="mt-1 text-[10px] text-[#9B8998]">{insight.source}{insight.observedAt ? ` · ${formatAge(insight.observedAt)}` : ""}</p>
                </div>
              </div>
            ))}
            {data?.dataQuality.missingSources.map((source) => (
              <p key={source} className="text-xs text-[#9B8998]">Not connected: {source}</p>
            ))}
          </div>
        </section>

        <section className="rounded-[28px] border border-[#F0E0E8] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-[#5B2453]">Current Conditions</h2>
            <span className="text-sm font-semibold text-[#9954B7]">Source details</span>
          </div>
          {weather?.status === "available" ? (
            <div className="mt-10 flex items-center gap-5">
              <div className="min-w-0">
                <WeatherIcon className="h-12 w-12 text-amber-500" />
                <div className="mt-3 font-display text-4xl font-bold text-[#382C3A]">{weather.temperatureC === null ? "—" : `${Math.round(weather.temperatureC)}°C`}</div>
                <div className="mt-1 max-w-[150px] truncate text-sm capitalize text-[#8B7A88]">{weather.description}</div>
              </div>
              <div className="space-y-3 border-l border-[#F0E0E8] pl-5 text-sm text-[#493A4B]">
                <div className="flex items-center gap-2"><CloudRain className="h-4 w-4 text-[#9954B7]" /> Rain probability unavailable</div>
                <div className="flex items-center gap-2"><Eye className="h-4 w-4 text-[#9954B7]" /> {weather.visibilityMeters === null ? "Visibility unavailable" : `${(weather.visibilityMeters / 1000).toFixed(1)} km visibility`}</div>
                <div className="flex items-center gap-2"><Navigation className="h-4 w-4 text-[#9954B7]" /> Traffic data unavailable</div>
                <div className="flex items-center gap-2 text-[#8B7A88]"><Clock3 className="h-4 w-4 text-[#9954B7]" /> {weather.observedAt ? `Observed ${formatAge(weather.observedAt)}` : "Observation time unavailable"}</div>
              </div>
            </div>
          ) : (
            <div className="mt-10 flex min-h-36 flex-col items-center justify-center text-center">
              <Cloud className="h-10 w-10 text-[#B48AAE]" />
              <p className="mt-3 font-semibold text-[#493A4B]">Weather data unavailable</p>
              <p className="mt-1 text-sm text-[#8B7A88]">Configure OPENWEATHER_API_KEY on the server to enable current conditions.</p>
            </div>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.7fr_0.9fr]">
        <section className="overflow-hidden rounded-[28px] border border-[#F0E0E8] bg-white shadow-sm">
          <div className="flex flex-wrap items-center gap-2 border-b border-[#F0E0E8] p-4">
            {layers.map((item) => {
              const Icon = item.icon;
              return (
                <button key={item.label} disabled={!item.available} onClick={() => setLayer(item.label)} title={item.available ? item.label : "This layer needs a verified data source"} className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold ${layer === item.label ? "border-[#6D2E5B] bg-[#6D2E5B] text-white" : "border-[#F0E0E8] bg-white text-[#713366]"} ${!item.available ? "cursor-not-allowed opacity-45" : ""}`}>
                  <Icon className="h-4 w-4" /> {item.label}
                </button>
              );
            })}
            <span className="ml-auto text-xs text-[#8B7A88]">OpenStreetMap</span>
          </div>
          <div className="relative h-[420px] bg-[#F8F4F1]">
            <iframe title="Interactive OpenStreetMap centered on selected location" src={mapUrl} className="h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            {loading && <div className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-2 text-xs font-semibold text-[#713366] shadow">Loading nearby data…</div>}
          </div>
          <div className="flex flex-wrap items-center gap-4 border-t border-[#F0E0E8] px-4 py-3 text-xs text-[#625364]">
            <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-blue-500" /> Selected location</span>
            <span className="flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-red-500" /> Reports listed at right</span>
            <span className="flex items-center gap-2"><Users className="h-4 w-4 text-[#9954B7]" /> Community observations</span>
          </div>
        </section>

        <section className="rounded-[28px] border border-[#F0E0E8] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-[#5B2453]">Nearby Insights (5 km)</h2>
            <span className="text-sm font-semibold text-[#9954B7]">{visibleReports.length} reports</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {(["All", "Incidents", "Safe Zones", "Transport"] as const).map((value) => (
              <button key={value} onClick={() => setFilter(value)} className={`rounded-full border px-3 py-2 text-xs font-semibold ${filter === value ? "border-[#6D2E5B] bg-[#6D2E5B] text-white" : "border-[#F0E0E8] bg-white text-[#713366]"}`}>{value}</button>
            ))}
          </div>
          <div className="mt-5 max-h-[340px] space-y-3 overflow-y-auto">
            {visibleReports.length === 0 ? (
              <div className="rounded-2xl bg-[#FFF8F6] p-5 text-center text-sm text-[#8B7A88]">
                {loading ? "Loading reports…" : "No eligible community reports found within this radius. This does not mean the area is safe."}
              </div>
            ) : visibleReports.map((report) => (
              <article key={report.id} className="rounded-2xl border border-[#F2E8ED] p-3">
                <div className="flex items-start gap-3">
                  <span className="rounded-full bg-rose-50 p-2 text-rose-500"><AlertTriangle className="h-4 w-4" /></span>
                  <div className="min-w-0 flex-1">
                    <div className="font-display font-bold text-[#5B2453]">{report.title}</div>
                    <div className="mt-1 text-xs text-[#8B7A88]">{report.location}</div>
                    <div className="mt-1 text-xs text-[#8B7A88]">{formatDistance(report.distanceKm)} away · {formatAge(report.createdAt)}</div>
                    <div className="mt-2 flex flex-wrap gap-2 text-[10px] font-bold uppercase">
                      <span className={`rounded-full px-2 py-1 ${report.status === "VERIFIED" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{report.status.replaceAll("_", " ")}</span>
                      <span className="rounded-full bg-rose-50 px-2 py-1 text-rose-700">{report.severity}</span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-4 text-[11px] leading-5 text-[#9B8998]">Community observations may be incomplete or inaccurate. Review status and timestamp before relying on a report.</p>
        </section>
      </div>
    </div>
  );
}
