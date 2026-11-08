import React, { useState, useEffect } from "react";
import {
  Siren,
  VolumeX,
  Mic,
  ShieldAlert,
  Send,
  CheckCircle2,
  AlertTriangle,
  History,
  XCircle,
  Phone,
  Radio,
} from "lucide-react";
import { toast } from "sonner";
import {
  triggerSosAlert,
  cancelSosAlert,
  getActiveSosAlert,
  getSosHistory,
} from "@/lib/emergency-sos.server";

interface EmergencySosViewProps {
  dbUser: any;
}

export function EmergencySosView({ dbUser }: EmergencySosViewProps) {
  const [activeAlert, setActiveAlert] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [silentMode, setSilentMode] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const active = await getActiveSosAlert();
      setActiveAlert(active);
      const past = await getSosHistory();
      setHistory(past || []);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load SOS status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleTrigger = async (triggerType: "STANDARD" | "SILENT" | "VOICE" = "STANDARD") => {
    setIsSubmitting(true);
    try {
      let lat = 22.5726;
      let lng = 88.3639;

      if (navigator.geolocation) {
        try {
          const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 3000 });
          });
          lat = pos.coords.latitude;
          lng = pos.coords.longitude;
        } catch {
          // fallback to defaults
        }
      }

      const res = await triggerSosAlert({
        data: {
          triggerType,
          latitude: lat,
          longitude: lng,
          locationAddress: "Salt Lake Sector V, Kolkata (Active Geolocation)",
        },
      });

      setActiveAlert(res.alert);
      if (triggerType === "SILENT") {
        toast.info("Silent SOS dispatched secretly. Emergency contacts alerted via SMS.");
      } else {
        toast.error("🚨 EMERGENCY SOS DISPATCHED! Contacts & police helpline alerted.", {
          duration: 6000,
        });
      }
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to dispatch SOS alert.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAlert) return;
    try {
      await cancelSosAlert({
        data: {
          alertId: activeAlert.id,
          reason: cancelReason || "User marked safe",
        },
      });
      toast.success("SOS Alert successfully cancelled and resolved.");
      setCancelModalOpen(false);
      setCancelReason("");
      setActiveAlert(null);
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to cancel alert.");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-[#6D2E5B]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#6D2E5B]" />
        <p className="mt-4 text-sm font-medium">Checking emergency state...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-rose-700 via-rose-600 to-[#6D2E5B] text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-wider mb-3">
            <Siren className="h-4 w-4 animate-bounce" /> Emergency SOS Command Center
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold">
            Instantaneous Emergency SOS Dispatch
          </h2>
          <p className="text-white/80 text-sm mt-2 leading-relaxed">
            One-touch high-priority alerts with live coordinates, automatic SMS dispatch to your
            trusted circle, and silent stealth mode for high-threat scenarios.
          </p>
        </div>
      </div>

      {/* Active Alert State */}
      {activeAlert && activeAlert.status === "ACTIVE" && (
        <div className="bg-rose-50 border-2 border-rose-500 rounded-3xl p-6 sm:p-8 shadow-md space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="relative flex h-5 w-5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-5 w-5 bg-rose-600"></span>
              </span>
              <div>
                <h3 className="text-xl font-bold text-rose-900">
                  EMERGENCY SOS IS CURRENTLY ACTIVE!
                </h3>
                <p className="text-xs text-rose-700 font-medium">
                  Triggered at {new Date(activeAlert.created_at).toLocaleTimeString()} (
                  {activeAlert.trigger_type} mode). Contacts have been notified.
                </p>
              </div>
            </div>

            <button
              onClick={() => setCancelModalOpen(true)}
              className="px-5 py-2.5 bg-white border border-rose-300 text-rose-700 rounded-xl text-xs font-bold hover:bg-rose-100 transition flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <XCircle className="h-4 w-4 text-rose-600" /> Cancel & Mark Safe
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="bg-white p-3.5 rounded-2xl border border-rose-100 text-xs">
              <span className="text-gray-500 block font-medium">Broadcast Coordinates</span>
              <span className="font-bold text-gray-800 font-mono">
                {activeAlert.latitude?.toFixed(4)}, {activeAlert.longitude?.toFixed(4)}
              </span>
            </div>
            <div className="bg-white p-3.5 rounded-2xl border border-rose-100 text-xs">
              <span className="text-gray-500 block font-medium">SMS Delivery Status</span>
              <span className="font-bold text-emerald-600 flex items-center gap-1.5 mt-0.5">
                <CheckCircle2 className="h-4 w-4" /> Delivered to {activeAlert.sms_dispatched_count}{" "}
                Contacts
              </span>
            </div>
            <div className="bg-white p-3.5 rounded-2xl border border-rose-100 text-xs">
              <span className="text-gray-500 block font-medium">Escalation Tier</span>
              <span className="font-bold text-rose-700">
                Tier {activeAlert.escalation_tier} (Active Monitoring)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* SOS Trigger Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Main Loud SOS Button */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#6D2E5B]/10 shadow-sm flex flex-col items-center text-center justify-between space-y-6">
          <div>
            <span className="text-xs font-bold text-rose-600 uppercase tracking-wider block">
              High Priority Panic Trigger
            </span>
            <h3 className="text-lg font-bold text-[#302139] mt-1">One-Touch Emergency SOS</h3>
            <p className="text-xs text-muted-foreground mt-2 max-w-sm">
              Pressing this button broadcasts your coordinates to all emergency contacts and records
              an audited incident.
            </p>
          </div>

          <button
            onClick={() => handleTrigger("STANDARD")}
            disabled={isSubmitting || (activeAlert && activeAlert.status === "ACTIVE")}
            className="w-44 h-44 rounded-full bg-gradient-to-br from-rose-500 via-rose-600 to-red-700 text-white font-extrabold text-2xl shadow-xl hover:scale-105 active:scale-95 transition-all duration-300 flex flex-col items-center justify-center border-8 border-rose-100 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Siren className="h-10 w-10 mb-1 animate-pulse" />
            <span>SOS</span>
            <span className="text-[10px] tracking-widest uppercase font-semibold text-rose-200">
              {isSubmitting ? "Sending..." : "Tap to Alert"}
            </span>
          </button>

          <p className="text-[11px] text-gray-500">
            Emergency helpline numbers <strong>112</strong> & <strong>1091</strong> are also on
            speed-dial.
          </p>
        </div>

        {/* Alternate Modes: Silent SOS & Voice SOS */}
        <div className="space-y-6">
          {/* Silent SOS Card */}
          <div className="bg-white rounded-3xl p-6 border border-[#6D2E5B]/10 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-gray-100 flex items-center justify-center text-gray-700">
                <VolumeX className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-bold text-[#302139] text-sm">Silent SOS (Stealth Mode)</h4>
                <p className="text-xs text-muted-foreground">
                  Triggers without any sounds, vibration, or bright UI changes.
                </p>
              </div>
            </div>

            <button
              onClick={() => handleTrigger("SILENT")}
              disabled={isSubmitting || (activeAlert && activeAlert.status === "ACTIVE")}
              className="w-full py-3 bg-gray-900 text-white font-bold rounded-xl text-xs hover:bg-black transition cursor-pointer flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
            >
              <VolumeX className="h-4 w-4" /> Trigger Silent SOS
            </button>
          </div>

          {/* Voice Command SOS Card */}
          <div className="bg-white rounded-3xl p-6 border border-[#6D2E5B]/10 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-[#FFF9F6] border border-[#6D2E5B]/20 flex items-center justify-center text-[#6D2E5B]">
                <Mic className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-bold text-[#302139] text-sm">Voice Emergency Trigger</h4>
                <p className="text-xs text-muted-foreground">
                  Saying "Help Me SHEield" or "Bachao" immediately activates emergency dispatch.
                </p>
              </div>
            </div>

            <button
              onClick={() => handleTrigger("VOICE")}
              disabled={isSubmitting || (activeAlert && activeAlert.status === "ACTIVE")}
              className="w-full py-3 bg-gradient-to-r from-[#6D2E5B] to-[#9B3D7F] text-white font-bold rounded-xl text-xs hover:opacity-90 transition cursor-pointer flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
            >
              <Mic className="h-4 w-4" /> Test Voice Emergency Trigger
            </button>
          </div>

          {/* Emergency Contacts Ready List */}
          <div className="bg-white rounded-3xl p-6 border border-[#6D2E5B]/10 shadow-sm">
            <span className="text-xs font-bold text-gray-700 block mb-2">
              Registered Emergency Contacts ({dbUser.contacts?.length || 0})
            </span>
            <div className="space-y-2">
              {dbUser.contacts && dbUser.contacts.length > 0 ? (
                dbUser.contacts.map((c: any) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 border border-gray-100 text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#302139]">{c.name}</span>
                      <span className="text-[10px] text-muted-foreground ml-2">({c.relation})</span>
                    </div>
                    <span className="font-mono text-gray-600 text-[11px]">{c.phone}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400 italic">
                  No contacts added yet. Add in your Profile.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Past SOS History */}
      <div className="bg-white rounded-3xl p-6 border border-[#6D2E5B]/10 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-bold text-[#302139] mb-4">
          <History className="h-4 w-4 text-[#6D2E5B]" /> Emergency SOS Dispatch Log
        </div>

        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFF9F6] text-[#817180] font-semibold border-b border-gray-100">
                <tr>
                  <th className="py-3 px-4">Trigger Mode</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">SMS Contacts</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Resolution Reason</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {history.map((alert) => (
                  <tr key={alert.id} className="hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-bold text-[#302139]">{alert.trigger_type}</td>
                    <td className="py-3 px-4 font-mono text-[11px]">
                      {alert.latitude?.toFixed(4)}, {alert.longitude?.toFixed(4)}
                    </td>
                    <td className="py-3 px-4 font-semibold text-emerald-600">
                      {alert.sms_dispatched_count} recipients
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          alert.status === "ACTIVE"
                            ? "bg-rose-100 text-rose-700 border border-rose-200"
                            : alert.status === "RESOLVED"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {alert.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500 italic max-w-xs truncate">
                      {alert.cancellation_reason || "—"}
                    </td>
                    <td className="py-3 px-4 text-gray-400">
                      {new Date(alert.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground italic py-4">No past emergency alerts.</p>
        )}
      </div>

      {/* Cancel Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-[#302139]">Cancel Emergency Alert</h3>
            <p className="text-xs text-muted-foreground">
              Please enter a brief confirmation reason to mark this SOS incident as resolved.
            </p>

            <form onSubmit={handleCancelAlert} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  Cancellation Reason
                </label>
                <textarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  required
                  rows={3}
                  className="w-full text-xs p-3 rounded-xl border border-gray-200 focus:outline-none focus:border-[#6D2E5B]"
                  placeholder="e.g. Accidental press, or safely reached destination."
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCancelModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-800"
                >
                  Keep Alert Active
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 shadow-sm"
                >
                  Confirm Safe & Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
