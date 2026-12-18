import React, { useState, useEffect, useRef } from "react";
import {
  ShieldCheck,
  Navigation,
  Clock,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Play,
  RotateCcw,
  Compass,
  History,
  PhoneCall,
  Activity,
  Radio,
} from "lucide-react";
import { toast } from "sonner";
import {
  startJourney,
  pingJourneyLocation,
  submitSafetyCheckin,
  escalateMissedCheckin,
  completeJourney,
  cancelJourney,
  getActiveJourney,
  getJourneyHistory,
} from "@/lib/journey-guardian.server";

interface JourneyGuardianViewProps {
  dbUser: any;
}

export function JourneyGuardianView({ dbUser }: JourneyGuardianViewProps) {
  const [activeJourney, setActiveJourney] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [checkinSecondsLeft, setCheckinSecondsLeft] = useState<number>(900); // 15 mins default
  const [isPinging, setIsPinging] = useState<boolean>(false);

  // New Journey Form
  const [fromName, setFromName] = useState("Kolkata City Centre");
  const [toName, setToName] = useState("Salt Lake Sector V");
  const [checkinInterval, setCheckinInterval] = useState(15);
  const [startCoords, setStartCoords] = useState<{ lat: number; lng: number }>({
    lat: 22.5855,
    lng: 88.4214,
  });
  const [destCoords, setDestCoords] = useState<{ lat: number; lng: number }>({
    lat: 22.5697,
    lng: 88.4332,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const active = await getActiveJourney();
      setActiveJourney(active);
      if (active) {
        const totalSec = active.checkin_interval * 60;
        const lastCheckMs = active.last_ping_at
          ? new Date(active.last_ping_at).getTime()
          : active.created_at
            ? new Date(active.created_at).getTime()
            : Date.now();
        const elapsedSec = Math.max(0, Math.floor((Date.now() - lastCheckMs) / 1000));
        setCheckinSecondsLeft(Math.max(1, totalSec - elapsedSec));
      }
      const pastJourneys = await getJourneyHistory();
      setHistory(pastJourneys || []);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load journey monitoring data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleMissedCheckinRef = useRef<() => Promise<void>>(async () => {});

  // Check-in countdown timer
  useEffect(() => {
    if (!activeJourney || activeJourney.status !== "Active") return;

    const timer = setInterval(() => {
      setCheckinSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleMissedCheckinRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeJourney]);

  const handleStartJourney = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsStarting(true);
    try {
      const created = await startJourney({
        data: {
          fromName,
          toName,
          startLat: startCoords.lat,
          startLng: startCoords.lng,
          destLat: destCoords.lat,
          destLng: destCoords.lng,
          checkinInterval,
        },
      });
      setActiveJourney(created);
      setCheckinSecondsLeft(checkinInterval * 60);
      toast.success("Journey Guardian active! Continuous monitoring started.");
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to start journey guardian.");
    } finally {
      setIsStarting(false);
    }
  };

  const handleConfirmSafety = async () => {
    if (!activeJourney) return;
    try {
      await submitSafetyCheckin({ data: { journeyId: activeJourney.id } });
      setCheckinSecondsLeft(activeJourney.checkin_interval * 60);
      toast.success("Safety check-in recorded! You're safe.");
      loadData();
    } catch (e: any) {
      toast.error(e.message || "Could not record safety check-in.");
    }
  };

  const handleMissedCheckin = async () => {
    if (!activeJourney) return;
    toast.error("🚨 Check-in missed! Escalating alert to emergency contacts...", {
      duration: 6000,
    });
    try {
      await escalateMissedCheckin({ data: { journeyId: activeJourney.id } });
      loadData();
    } catch (e) {
      console.error(e);
    }
  };
  handleMissedCheckinRef.current = handleMissedCheckin;

  const handlePingLocation = async () => {
    if (!activeJourney) return;
    if (!navigator.geolocation) {
      toast.error("Browser geolocation is not supported on this device.");
      return;
    }
    setIsPinging(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await pingJourneyLocation({
            data: {
              journeyId: activeJourney.id,
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            },
          });
          if (res.isDeviated) {
            toast.warning(`Deviation warning! You are ${res.deviationKm}km off corridor.`);
          } else {
            toast.success("Live GPS location ping recorded successfully.");
          }
          loadData();
        } catch (e: any) {
          toast.error(e.message || "Failed to record location ping.");
        } finally {
          setIsPinging(false);
        }
      },
      () => {
        toast.error("GPS permission denied or unavailable. Cannot record live location ping.");
        setIsPinging(false);
      },
      { timeout: 8000 },
    );
  };

  const handleCancel = async () => {
    if (!activeJourney) return;
    if (!confirm("Cancel this active journey? Monitoring and check-in timers will stop.")) return;
    try {
      await cancelJourney({ data: { journeyId: activeJourney.id } });
      toast.info("Active journey cancelled.");
      setActiveJourney(null);
      loadData();
    } catch (e: any) {
      toast.error(e.message || "Could not cancel journey.");
    }
  };

  const handleComplete = async () => {
    if (!activeJourney) return;
    try {
      await completeJourney({ data: { journeyId: activeJourney.id } });
      toast.success("Journey marked as safely completed!");
      setActiveJourney(null);
      loadData();
    } catch (e: any) {
      toast.error(e.message || "Could not complete journey.");
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-[#6D2E5B]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#6D2E5B]" />
        <p className="mt-4 text-sm font-medium">Loading Journey Guardian status...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#6D2E5B] to-[#9B3D7F] text-white rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-wider mb-3">
            <ShieldCheck className="h-4 w-4" /> Non-Map Route Guardian
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold">
            Journey Guardian & Departure Monitor
          </h2>
          <p className="text-white/80 text-sm mt-2 leading-relaxed">
            Real-time continuous location telemetry, cross-track corridor deviation detection,
            prolonged stop sensors, and automated check-in countdowns for unattended night commutes.
          </p>
        </div>
      </div>

      {/* Active Journey View */}
      {activeJourney && activeJourney.status === "Active" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Status Card */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-[#6D2E5B]/10 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="flex items-center gap-3">
                <span className="relative flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
                </span>
                <div>
                  <h3 className="font-bold text-[#302139] text-lg">Active Monitored Trip</h3>
                  <p className="text-xs text-muted-foreground">
                    Started{" "}
                    {new Date(activeJourney.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  activeJourney.risk_level === "High Risk"
                    ? "bg-rose-100 text-rose-700 border border-rose-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                {activeJourney.risk_level}
              </span>
            </div>

            {/* Origin & Destination Display */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#FFF9F6] border border-[#6D2E5B]/10">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#817180] mb-1">
                  <MapPin className="h-4 w-4 text-[#6D2E5B]" /> Origin Departure
                </div>
                <div className="text-sm font-bold text-[#302139]">{activeJourney.from_name}</div>
                <div className="text-[11px] text-[#817180] mt-1 font-mono">
                  {activeJourney.start_lat?.toFixed(4)}, {activeJourney.start_lng?.toFixed(4)}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#FFF9F6] border border-[#6D2E5B]/10">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#817180] mb-1">
                  <Navigation className="h-4 w-4 text-[#9B3D7F]" /> Target Destination
                </div>
                <div className="text-sm font-bold text-[#302139]">{activeJourney.to_name}</div>
                <div className="text-[11px] text-[#817180] mt-1 font-mono">
                  {activeJourney.dest_lat?.toFixed(4)}, {activeJourney.dest_lng?.toFixed(4)}
                </div>
              </div>
            </div>

            {/* Telemetry Metrics */}
            <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-gray-50 border border-gray-100 text-center">
              <div>
                <span className="text-[11px] text-muted-foreground block font-medium">
                  Corridor Distance
                </span>
                <span className="text-base font-extrabold text-[#302139]">
                  {activeJourney.distance} km
                </span>
              </div>
              <div>
                <span className="text-[11px] text-muted-foreground block font-medium">
                  Est. Duration
                </span>
                <span className="text-base font-extrabold text-[#302139]">
                  {activeJourney.duration} mins
                </span>
              </div>
              <div>
                <span className="text-[11px] text-muted-foreground block font-medium">
                  Deviation Count
                </span>
                <span
                  className={`text-base font-extrabold ${activeJourney.deviation_count > 0 ? "text-amber-600" : "text-emerald-600"}`}
                >
                  {activeJourney.deviation_count}
                </span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={handlePingLocation}
                disabled={isPinging}
                className="px-4 py-2.5 rounded-xl bg-[#6D2E5B] text-white text-xs font-bold hover:bg-[#582449] transition flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
              >
                <Radio className="h-4 w-4 animate-pulse" />
                {isPinging ? "Broadcasting Ping..." : "Ping Current Telemetry"}
              </button>

              <button
                onClick={handleComplete}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Complete Journey Safely
              </button>

              <button
                onClick={handleCancel}
                className="px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-gray-700 text-xs font-bold hover:bg-gray-50 transition flex items-center gap-2 cursor-pointer"
              >
                Cancel Journey
              </button>
            </div>
          </div>

          {/* Safety Check-in Timer Card */}
          <div className="bg-white rounded-3xl p-6 border border-[#6D2E5B]/10 shadow-sm flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-primary-deep uppercase tracking-wider mb-2">
                <Clock className="h-4 w-4 text-[#6D2E5B]" /> Periodic Safety Check-In
              </div>
              <p className="text-xs text-muted-foreground">
                You must confirm your safety before this timer expires. Failure to respond escalates
                to your Emergency SOS system and dispatches push notifications to registered
                contact devices when configured.
              </p>
            </div>

            <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#FFF9F6] to-pink-50 rounded-2xl border border-pink-100">
              <span className="text-4xl font-display font-extrabold text-[#6D2E5B] font-mono tracking-wider">
                {formatTimer(checkinSecondsLeft)}
              </span>
              <span className="text-[11px] text-muted-foreground mt-2 font-medium">
                Next check-in prompt ({activeJourney.checkin_interval}m cycle)
              </span>

              <button
                onClick={handleConfirmSafety}
                className="mt-5 w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-xl text-sm shadow-md hover:from-emerald-600 hover:to-teal-700 transition cursor-pointer flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="h-5 w-5" />I Am Safe (Reset Timer)
              </button>
            </div>

            {/* Recent Journey Events List */}
            <div>
              <span className="text-xs font-bold text-gray-700 block mb-2">
                Recent Journey Events
              </span>
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1 text-xs">
                {activeJourney.events && activeJourney.events.length > 0 ? (
                  activeJourney.events.slice(0, 5).map((evt: any) => (
                    <div key={evt.id} className="p-2 rounded-lg bg-gray-50 border border-gray-100">
                      <div className="flex items-center justify-between text-[10px] text-gray-500">
                        <span className="font-bold text-[#6D2E5B]">{evt.event_type}</span>
                        <span>
                          {new Date(evt.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-700 mt-0.5">{evt.details}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-400 italic">No events logged yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Setup New Journey Card */
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#6D2E5B]/10 shadow-sm max-w-3xl">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-6">
            <div className="h-10 w-10 rounded-2xl bg-[#FFF9F6] border border-[#6D2E5B]/20 flex items-center justify-center text-[#6D2E5B]">
              <Play className="h-5 w-5 fill-current" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#302139]">Initiate Monitored Journey</h3>
              <p className="text-xs text-muted-foreground">
                Set departure and destination coordinates to start autonomous tracking without maps.
              </p>
            </div>
          </div>

          <form onSubmit={handleStartJourney} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  Departure Location Name
                </label>
                <input
                  type="text"
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                  required
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#6D2E5B]"
                  placeholder="e.g. Park Street Office"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  Destination Location Name
                </label>
                <input
                  type="text"
                  value={toName}
                  onChange={(e) => setToName(e.target.value)}
                  required
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-[#6D2E5B]"
                  placeholder="e.g. Salt Lake Sector V Residence"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  Departure GPS (Lat, Lng)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    step="0.0001"
                    value={startCoords.lat}
                    onChange={(e) =>
                      setStartCoords({ ...startCoords, lat: parseFloat(e.target.value) })
                    }
                    className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200"
                  />
                  <input
                    type="number"
                    step="0.0001"
                    value={startCoords.lng}
                    onChange={(e) =>
                      setStartCoords({ ...startCoords, lng: parseFloat(e.target.value) })
                    }
                    className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  Destination GPS (Lat, Lng)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    step="0.0001"
                    value={destCoords.lat}
                    onChange={(e) =>
                      setDestCoords({ ...destCoords, lat: parseFloat(e.target.value) })
                    }
                    className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200"
                  />
                  <input
                    type="number"
                    step="0.0001"
                    value={destCoords.lng}
                    onChange={(e) =>
                      setDestCoords({ ...destCoords, lng: parseFloat(e.target.value) })
                    }
                    className="w-full text-xs px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Automated Safety Check-in Interval
              </label>
              <select
                value={checkinInterval}
                onChange={(e) => setCheckinInterval(Number(e.target.value))}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-[#6D2E5B]"
              >
                <option value={5}>Every 5 minutes (High-Risk late night)</option>
                <option value={10}>Every 10 minutes</option>
                <option value={15}>Every 15 minutes (Recommended standard)</option>
                <option value={30}>Every 30 minutes (Daytime / Highway commute)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isStarting}
              className="w-full py-3 bg-[#6E2D62] text-white font-bold rounded-xl text-sm shadow-sm hover:bg-[#582449] transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <ShieldCheck className="h-5 w-5" />
              {isStarting ? "Starting Journey..." : "Begin Monitored Journey"}
            </button>
          </form>
        </div>
      )}

      {/* Past Journey History Table */}
      <div className="bg-white rounded-3xl p-6 border border-[#6D2E5B]/10 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-bold text-[#302139] mb-4">
          <History className="h-4 w-4 text-[#6D2E5B]" /> Monitored Journey History
        </div>

        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFF9F6] text-[#817180] font-semibold border-b border-gray-100">
                <tr>
                  <th className="py-3 px-4">Route</th>
                  <th className="py-3 px-4">Distance</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Deviations</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {history.map((j) => (
                  <tr key={j.id} className="hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-semibold text-[#302139]">
                      {j.from_name} <span className="text-gray-400">→</span> {j.to_name}
                    </td>
                    <td className="py-3 px-4">{j.distance} km</td>
                    <td className="py-3 px-4">{j.duration} mins</td>
                    <td className="py-3 px-4">
                      <span
                        className={
                          j.deviation_count > 0 ? "text-amber-600 font-bold" : "text-gray-500"
                        }
                      >
                        {j.deviation_count}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          j.status === "Completed"
                            ? "bg-emerald-50 text-emerald-700"
                            : j.status === "Active"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {j.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-400">
                      {new Date(j.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground italic py-4">No past journeys on record.</p>
        )}
      </div>
    </div>
  );
}
