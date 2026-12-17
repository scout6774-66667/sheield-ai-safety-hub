import React, { useState, useEffect, useCallback } from "react";
import { ShieldAlert, KeyRound, RefreshCw, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";
import {
  getSecurityCenterData,
  resolveSecurityEvent,
  revokeAdminTargetSession,
} from "@/lib/admin-operations.server";
import { formatRoleLabel, hasAdminPermission } from "@/lib/admin-rbac";
import type { AdminSessionUser } from "@/lib/admin-types";
import { AdminLoadingSkeleton, StatusPill } from "./AdminUi";

interface AdminSecurityViewProps {
  currentAdmin: AdminSessionUser;
}

export const AdminSecurityView: React.FC<AdminSecurityViewProps> = ({ currentAdmin }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const canWrite = hasAdminPermission(
    currentAdmin.role,
    "security:write",
    currentAdmin.customPermissions,
  );

  const loadSecurity = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getSecurityCenterData();
      setData(res);
    } catch (err: any) {
      toast.error(err.message || "Failed to load security center.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSecurity();
  }, [loadSecurity]);

  const handleRevokeSession = async (sessionId: string) => {
    setBusy(true);
    try {
      await revokeAdminTargetSession({ data: { sessionId } });
      toast.success("Session revoked.");
      await loadSecurity();
    } catch (err: any) {
      toast.error(err.message || "Failed to revoke session.");
    } finally {
      setBusy(false);
    }
  };

  const handleResolveEvent = async (eventId: string) => {
    setBusy(true);
    try {
      await resolveSecurityEvent({ data: { eventId } });
      toast.success("Security event marked resolved.");
      await loadSecurity();
    } catch (err: any) {
      toast.error(err.message || "Failed to resolve security event.");
    } finally {
      setBusy(false);
    }
  };

  if (loading && !data) return <AdminLoadingSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={loadSecurity}
          className="px-3.5 py-2 rounded-xl border border-[#6D2E5B]/20 bg-white text-[#6D2E5B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh Security
          Telemetry
        </button>
      </div>

      {/* Security Events */}
      <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5 shadow-xs">
        <h2 className="font-serif font-bold text-base text-[#302139] mb-4 flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-[#6D2E5B]" /> Security Alerts, Rate Limits & Auth
          Events
        </h2>
        {(data?.securityEvents || []).length === 0 ? (
          <p className="text-xs text-muted-foreground py-6 text-center">
            No security events recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-gray-100 text-xs">
            {data.securityEvents.map((ev: any) => (
              <div
                key={ev.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <StatusPill
                      label={ev.severity}
                      tone={
                        ev.severity === "HIGH" || ev.severity === "CRITICAL"
                          ? "danger"
                          : ev.severity === "MEDIUM"
                            ? "warning"
                            : "info"
                      }
                    />
                    <span className="font-bold text-[#302139]">{ev.event_type}</span>
                    {ev.resolved && <StatusPill label="Resolved" tone="success" />}
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-1">
                    {ev.email || ev.user_id || "Anonymous"} •{" "}
                    {ev.details_json ? JSON.stringify(ev.details_json) : "No extra metadata"}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(ev.created_at).toLocaleString()}
                  </span>
                  {canWrite && !ev.resolved && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleResolveEvent(ev.id)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3 w-3" /> Resolve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Sessions & Admin Accounts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5 shadow-xs">
          <h3 className="font-serif font-bold text-sm text-[#302139] mb-3 flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#6D2E5B]" /> Active User Sessions (
            {data?.activeSessions?.length || 0})
          </h3>
          {(data?.activeSessions || []).length === 0 ? (
            <p className="text-xs text-muted-foreground py-4">No active database sessions.</p>
          ) : (
            <div className="divide-y divide-gray-100 text-xs max-h-80 overflow-y-auto">
              {data.activeSessions.map((s: any) => (
                <div key={s.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-[#302139]">{s.user?.email || s.user_id}</div>
                    <div className="text-[10px] text-muted-foreground">
                      Expires: {new Date(s.expires).toLocaleString()}
                    </div>
                  </div>
                  {canWrite && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRevokeSession(s.id)}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-bold text-[11px] cursor-pointer"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5 shadow-xs">
          <h3 className="font-serif font-bold text-sm text-[#302139] mb-3 flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#6D2E5B]" /> Authorized Console Accounts
          </h3>
          <div className="divide-y divide-gray-100 text-xs max-h-80 overflow-y-auto">
            {(data?.adminUsers || []).map((a: any) => (
              <div key={a.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-[#302139]">{a.full_name}</div>
                  <div className="text-[11px] text-muted-foreground">{a.email}</div>
                </div>
                <div className="text-right">
                  <StatusPill label={formatRoleLabel(a.role)} tone="plum" />
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    {a.last_login_at
                      ? `Last: ${new Date(a.last_login_at).toLocaleDateString()}`
                      : "No recorded login"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
