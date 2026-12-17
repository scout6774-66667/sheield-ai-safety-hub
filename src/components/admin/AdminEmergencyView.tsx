import React, { useState, useEffect, useCallback } from "react";
import {
  Siren,
  RefreshCw,
  Search,
  MapPin,
  Phone,
  Download,
  Navigation,
  AlertTriangle,
  CheckCircle2,
  Send,
  ShieldAlert,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { getEmergencyOperations, updateEmergencyAlert } from "@/lib/admin-operations.server";
import { hasAdminPermission } from "@/lib/admin-rbac";
import type { AdminSessionUser, EmergencyResponseStatus } from "@/lib/admin-types";
import { AdminEmptyState, AdminLoadingSkeleton, StatusPill, downloadCsv } from "./AdminUi";

const LIFECYCLE_STATES: EmergencyResponseStatus[] = [
  "CREATED",
  "QUEUED",
  "DISPATCHED",
  "DELIVERED",
  "FAILED",
  "ACKNOWLEDGED",
  "RESOLVED",
];

interface AdminEmergencyViewProps {
  currentAdmin: AdminSessionUser;
  globalSearch: string;
}

export const AdminEmergencyView: React.FC<AdminEmergencyViewProps> = ({
  currentAdmin,
  globalSearch,
}) => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [responseFilter, setResponseFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedAlert, setSelectedAlert] = useState<any | null>(null);

  const [noteInput, setNoteInput] = useState("");
  const [resolutionInput, setResolutionInput] = useState("");
  const [escalationInput, setEscalationInput] = useState("");
  const [busy, setBusy] = useState(false);

  const canOperate = hasAdminPermission(
    currentAdmin.role,
    "emergency:operate",
    currentAdmin.customPermissions,
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getEmergencyOperations({
        data: {
          status: statusFilter,
          responseStatus: responseFilter,
          search: search.trim() || globalSearch.trim() || undefined,
        },
      });
      setData(res);
      if (selectedAlert) {
        const refreshed = res.alerts.find((a: any) => a.id === selectedAlert.id);
        if (refreshed) setSelectedAlert(refreshed);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load emergency operations.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, responseFilter, search, globalSearch, selectedAlert?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUpdateAlert = async (payload: {
    alertId: string;
    responseStatus?: EmergencyResponseStatus;
    sosStatus?: "ACTIVE" | "ESCALATED" | "RESOLVED" | "CANCELLED";
    assignedOperatorId?: string | null;
    note?: string;
    escalationReason?: string;
    resolutionNotes?: string;
    retryNotification?: boolean;
  }) => {
    setBusy(true);
    try {
      await updateEmergencyAlert({ data: payload });
      toast.success("Emergency record updated and logged.");
      setNoteInput("");
      setResolutionInput("");
      setEscalationInput("");
      await loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to update emergency record.");
    } finally {
      setBusy(false);
    }
  };

  const handleExportEmergencyCsv = () => {
    if (!data?.alerts) return;
    const headers = [
      "Alert ID",
      "User Name",
      "Phone",
      "Trigger Type",
      "SOS Status",
      "Response State",
      "Location Address",
      "Latitude",
      "Longitude",
      "Escalation Tier",
      "Created At",
      "Resolved At",
    ];
    const rows = data.alerts.map((a: any) => [
      a.id,
      a.user?.full_name || "Unknown",
      a.user?.phone || "",
      a.trigger_type,
      a.status,
      a.response_status,
      a.location_address || "",
      a.latitude ?? "",
      a.longitude ?? "",
      a.escalation_tier,
      a.created_at,
      a.resolved_at || "",
    ]);
    downloadCsv(
      `sheield-emergency-report-${new Date().toISOString().slice(0, 10)}.csv`,
      headers,
      rows,
    );
    toast.success("Emergency operations CSV exported.");
  };

  if (loading && !data) return <AdminLoadingSkeleton rows={6} />;

  const alerts = data?.alerts || [];
  const activeJourneys = data?.activeJourneys || [];
  const operators = data?.operators || [];

  return (
    <div className="space-y-6">
      {/* Institutional Disclaimer Banner */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-950">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
        <div>
          <span className="font-bold">Operational Scope & Dispatch Notice: </span>
          {data?.smsProviderConfigured
            ? "External SMS provider credentials are present. Delivery states reflect provider responses."
            : "External SMS gateway credentials are not configured in this environment. Alerts are recorded in PostgreSQL and cannot be marked externally delivered without provider confirmation. Administrators do not directly dispatch police/112 units without an authorized external integration."}
        </div>
      </div>

      {/* Filters & Controls */}
      <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 max-w-xs min-w-[200px]">
            <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, user, phone, location..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#6D2E5B]/15 bg-[#FFF9F6] text-xs"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#6D2E5B]/15 bg-white text-xs font-semibold"
            aria-label="Filter by SOS status"
          >
            <option value="ALL">All SOS Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="ESCALATED">Escalated</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <select
            value={responseFilter}
            onChange={(e) => setResponseFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#6D2E5B]/15 bg-white text-xs font-semibold"
            aria-label="Filter by response state"
          >
            <option value="ALL">All Lifecycle States</option>
            {LIFECYCLE_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportEmergencyCsv}
            className="px-3.5 py-2 rounded-xl border border-[#6D2E5B]/20 bg-[#FFF9F6] text-[#6D2E5B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Export Report
          </button>
          <button
            type="button"
            onClick={loadData}
            className="px-3.5 py-2 rounded-xl border border-[#6D2E5B]/20 bg-white text-[#6D2E5B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
      </div>

      {/* Main Split: SOS Queue + Detail Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-3">
          {alerts.length === 0 ? (
            <AdminEmptyState
              title="No Emergency SOS Alerts Found"
              description="No SOS records match the current status or search criteria."
              icon={Siren}
            />
          ) : (
            alerts.map((alert: any) => {
              const isSelected = selectedAlert?.id === alert.id;
              return (
                <div
                  key={alert.id}
                  onClick={() => setSelectedAlert(alert)}
                  className={`bg-white rounded-2xl border p-4 cursor-pointer transition ${
                    isSelected
                      ? "border-[#6D2E5B] ring-2 ring-[#6D2E5B]/15 shadow-sm"
                      : "border-[#6D2E5B]/10 hover:border-[#6D2E5B]/30"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <StatusPill
                          label={alert.status}
                          tone={
                            alert.status === "ACTIVE" || alert.status === "ESCALATED"
                              ? "danger"
                              : alert.status === "RESOLVED"
                                ? "success"
                                : "neutral"
                          }
                        />
                        <StatusPill label={alert.response_status || "CREATED"} tone="plum" />
                        <span className="text-[11px] font-bold text-[#302139]">
                          {alert.trigger_type}
                        </span>
                        {alert.escalation_tier > 1 && (
                          <StatusPill label={`Tier ${alert.escalation_tier}`} tone="warning" />
                        )}
                      </div>
                      <h3 className="font-bold text-sm text-[#302139] mt-2">
                        {alert.user?.full_name || "Unknown User"}{" "}
                        <span className="text-xs font-normal text-muted-foreground">
                          ({alert.user?.phone || alert.user?.email || "No contact"})
                        </span>
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#6D2E5B] shrink-0" />
                        <span>
                          {alert.location_address || "Address unavailable"}
                          {alert.latitude != null && alert.longitude != null
                            ? ` (${alert.latitude.toFixed(4)}, ${alert.longitude.toFixed(4)})`
                            : " (Coordinates unavailable)"}
                        </span>
                      </p>
                    </div>
                    <div className="text-right text-[11px] text-muted-foreground">
                      <div className="font-mono text-[10px]">ID: {alert.id.slice(0, 8)}...</div>
                      <div>{new Date(alert.created_at).toLocaleString()}</div>
                      <div className="mt-1">
                        Delivery: <strong>{alert.delivery_status}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Selected SOS Inspector */}
        <div className="bg-white rounded-2xl border border-[#6D2E5B]/15 p-5 shadow-xs h-fit sticky top-20">
          {!selectedAlert ? (
            <div className="text-center py-12 text-xs text-muted-foreground">
              <Siren className="h-8 w-8 mx-auto mb-2 text-[#6D2E5B]/40" />
              Select an SOS alert from the queue to inspect coordinates, notification history,
              assign an operator, or update response status.
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-gray-100">
                <div>
                  <span className="text-[10px] font-mono text-muted-foreground">
                    {selectedAlert.id}
                  </span>
                  <h3 className="font-serif font-bold text-base text-[#302139]">
                    {selectedAlert.user?.full_name}
                  </h3>
                  <div className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Phone className="h-3 w-3" />{" "}
                    {selectedAlert.user?.phone || selectedAlert.user?.email || "No phone"}
                  </div>
                </div>
                <StatusPill
                  label={selectedAlert.response_status || "CREATED"}
                  tone={selectedAlert.status === "RESOLVED" ? "success" : "danger"}
                />
              </div>

              {/* Emergency Contact & Location */}
              <div className="bg-[#FFF9F6] rounded-xl p-3 space-y-1.5 border border-[#6D2E5B]/10">
                <div>
                  <strong>Emergency Contact:</strong>{" "}
                  {selectedAlert.user?.emergency_contact_name || "Not set"}{" "}
                  {selectedAlert.user?.emergency_contact_number
                    ? `(${selectedAlert.user.emergency_contact_number})`
                    : ""}
                </div>
                <div>
                  <strong>Location:</strong> {selectedAlert.location_address || "Unavailable"}
                </div>
                {selectedAlert.latitude != null && selectedAlert.longitude != null && (
                  <div className="font-mono text-[11px] text-[#6D2E5B]">
                    GPS: {selectedAlert.latitude.toFixed(5)}, {selectedAlert.longitude.toFixed(5)}
                  </div>
                )}
              </div>

              {/* Operator Controls */}
              {canOperate && (
                <div className="space-y-3 pt-1">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">
                      Assign Emergency Operator
                    </label>
                    <select
                      value={selectedAlert.assigned_operator_id || ""}
                      disabled={busy}
                      onChange={(e) =>
                        handleUpdateAlert({
                          alertId: selectedAlert.id,
                          assignedOperatorId: e.target.value || null,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold"
                    >
                      <option value="">Unassigned</option>
                      {operators.map((op: any) => (
                        <option key={op.id} value={op.id}>
                          {op.full_name} ({op.role})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">
                      Operational Lifecycle State
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {LIFECYCLE_STATES.map((st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            handleUpdateAlert({
                              alertId: selectedAlert.id,
                              responseStatus: st,
                            })
                          }
                          className={`px-2 py-1.5 rounded-lg text-[10px] font-bold border cursor-pointer transition ${
                            selectedAlert.response_status === st
                              ? "bg-[#6D2E5B] text-white border-[#6D2E5B]"
                              : "bg-white text-gray-700 border-gray-200 hover:bg-[#FFF9F6]"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Internal Note */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">
                      Record Action / Internal Note
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={noteInput}
                        onChange={(e) => setNoteInput(e.target.value)}
                        placeholder="Log operator verification or call attempt..."
                        className="flex-1 px-3 py-1.5 rounded-xl border border-gray-200 text-xs"
                      />
                      <button
                        type="button"
                        disabled={busy || !noteInput.trim()}
                        onClick={() =>
                          handleUpdateAlert({ alertId: selectedAlert.id, note: noteInput })
                        }
                        className="px-3 py-1.5 rounded-xl bg-[#6D2E5B] text-white font-bold cursor-pointer disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Escalation & Resolution */}
                  <div className="grid grid-cols-1 gap-2 pt-1 border-t border-gray-100">
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={escalationInput}
                        onChange={(e) => setEscalationInput(e.target.value)}
                        placeholder="Escalation reason..."
                        className="flex-1 px-3 py-1.5 rounded-xl border border-amber-200 text-xs"
                      />
                      <button
                        type="button"
                        disabled={busy || !escalationInput.trim()}
                        onClick={() =>
                          handleUpdateAlert({
                            alertId: selectedAlert.id,
                            sosStatus: "ESCALATED",
                            escalationReason: escalationInput,
                          })
                        }
                        className="px-3 py-1.5 rounded-xl bg-amber-600 text-white font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" /> Escalate
                      </button>
                    </div>

                    {selectedAlert.status !== "RESOLVED" && (
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={resolutionInput}
                          onChange={(e) => setResolutionInput(e.target.value)}
                          placeholder="Resolution documentation..."
                          className="flex-1 px-3 py-1.5 rounded-xl border border-emerald-200 text-xs"
                        />
                        <button
                          type="button"
                          disabled={busy || !resolutionInput.trim()}
                          onClick={() =>
                            handleUpdateAlert({
                              alertId: selectedAlert.id,
                              sosStatus: "RESOLVED",
                              responseStatus: "RESOLVED",
                              resolutionNotes: resolutionInput,
                            })
                          }
                          className="px-3 py-1.5 rounded-xl bg-emerald-700 text-white font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                        </button>
                      </div>
                    )}

                    {selectedAlert.delivery_status === "FAILED" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          handleUpdateAlert({
                            alertId: selectedAlert.id,
                            retryNotification: true,
                          })
                        }
                        className="w-full py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 font-bold text-xs cursor-pointer"
                      >
                        Retry Failed Notification
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Operator Notes & Timeline */}
              <div>
                <h4 className="font-bold text-[#302139] mb-1.5">Operator Action Timeline</h4>
                {!Array.isArray(selectedAlert.operator_notes) ||
                selectedAlert.operator_notes.length === 0 ? (
                  <p className="text-[11px] text-muted-foreground">
                    No operator notes recorded yet.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {selectedAlert.operator_notes.map((n: any, idx: number) => (
                      <div
                        key={n.id || idx}
                        className="p-2 rounded-xl bg-gray-50 border border-gray-100 text-[11px]"
                      >
                        <div className="font-bold text-[#302139]">
                          {n.operatorName || "Operator"} • {n.action}
                        </div>
                        <div className="text-gray-700 mt-0.5">{n.note}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">
                          {new Date(n.timestamp).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Active Journey Guardian Sessions */}
      <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-serif font-bold text-base text-[#302139] flex items-center gap-2">
            <Navigation className="h-4 w-4 text-[#6D2E5B]" /> Active Journey Guardian Sessions
          </h3>
          <StatusPill label={`${activeJourneys.length} Active`} tone="plum" />
        </div>
        {activeJourneys.length === 0 ? (
          <p className="text-xs text-muted-foreground py-4">
            No active Journey Guardian sessions at this moment.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFF9F6] text-[10px] uppercase text-muted-foreground">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Route</th>
                  <th className="p-3">Check-In Status</th>
                  <th className="p-3">Deviations</th>
                  <th className="p-3">Last Ping</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {activeJourneys.map((j: any) => (
                  <tr key={j.id}>
                    <td className="p-3 font-bold">
                      {j.user?.full_name} ({j.user?.phone || "No phone"})
                    </td>
                    <td className="p-3">
                      {j.from_name} → {j.to_name} ({j.distance} km)
                    </td>
                    <td className="p-3">
                      <StatusPill
                        label={j.checkin_status}
                        tone={j.checkin_status === "MISSED" ? "danger" : "info"}
                      />
                    </td>
                    <td className="p-3">
                      {j.deviation_count > 0 ? (
                        <span className="text-rose-700 font-bold inline-flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" /> {j.deviation_count}
                        </span>
                      ) : (
                        "0"
                      )}
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {j.last_ping_at ? new Date(j.last_ping_at).toLocaleTimeString() : "Pending"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
