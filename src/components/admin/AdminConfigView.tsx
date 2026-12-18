import React, { useState, useEffect, useCallback } from "react";
import { Settings, Save, RefreshCw, ShieldCheck, Lock } from "lucide-react";
import { toast } from "sonner";
import { getSystemConfigs, upsertSystemConfig } from "@/lib/admin-operations.server";
import { hasAdminPermission } from "@/lib/admin-rbac";
import type { AdminSessionUser } from "@/lib/admin-types";
import { AdminLoadingSkeleton, StatusPill } from "./AdminUi";

const CONFIG_CATEGORIES = [
  "platform",
  "notifications",
  "email",
  "sms",
  "firebase",
  "maps",
  "ingestion",
  "moderation",
  "thresholds",
  "features",
];

interface AdminConfigViewProps {
  currentAdmin: AdminSessionUser;
}

export const AdminConfigView: React.FC<AdminConfigViewProps> = ({ currentAdmin }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [keyInput, setKeyInput] = useState("");
  const [categoryInput, setCategoryInput] = useState("platform");
  const [valueInput, setValueInput] = useState('{"enabled": true}');
  const [descInput, setDescInput] = useState("");
  const [isSensitive, setIsSensitive] = useState(false);

  const canWrite = hasAdminPermission(
    currentAdmin.role,
    "config:write",
    currentAdmin.customPermissions,
  );

  const loadConfigs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getSystemConfigs();
      setData(res);
    } catch (err: any) {
      toast.error(err.message || "Failed to load system configuration.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConfigs();
  }, [loadConfigs]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim()) {
      toast.error("Configuration key is required.");
      return;
    }
    let parsedValue: any;
    try {
      parsedValue = JSON.parse(valueInput);
    } catch {
      parsedValue = valueInput;
    }

    setSaving(true);
    try {
      await upsertSystemConfig({
        data: {
          key: keyInput.trim(),
          category: categoryInput,
          value: parsedValue,
          description: descInput.trim() || undefined,
          isSensitive,
        },
      });
      toast.success(`Configuration "${keyInput.trim()}" saved and audited.`);
      setKeyInput("");
      setDescInput("");
      await loadConfigs();
    } catch (err: any) {
      toast.error(err.message || "Failed to save configuration.");
    } finally {
      setSaving(false);
    }
  };

  if (loading && !data) return <AdminLoadingSkeleton rows={5} />;

  const envStatus = data?.envIntegrationStatus || {};

  return (
    <div className="space-y-6">
      {/* Secret Protection Notice */}
      <div className="bg-white rounded-2xl border border-[#6D2E5B]/15 p-4 flex items-center gap-3 text-xs text-[#302139]">
        <Lock className="h-4 w-4 text-[#6D2E5B] shrink-0" />
        <span>
          <strong>Credential Security:</strong> Sensitive provider API keys (JWT, encryption,
          Firebase, Resend) are managed exclusively via server environment variables and are never
          exposed in plaintext to the browser.
        </span>
      </div>

      {/* Environment Provider Readiness */}
      <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif font-bold text-base text-[#302139] flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#6D2E5B]" /> Server Environment & Provider
            Readiness
          </h2>
          <button
            type="button"
            onClick={loadConfigs}
            className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {[
            { label: "PostgreSQL Database", ok: envStatus.database },
            { label: "JWT Session Signing", ok: envStatus.jwtAuth },
            { label: "AES-256-GCM Encryption", ok: envStatus.encryption },
            { label: "Email Provider (Resend / SendGrid)", ok: envStatus.emailProvider },
            {
              label: "Push Alerts (FCM)",
              ok: Boolean(envStatus.fcmProvider ?? envStatus.firebaseAdmin),
            },
            { label: "Firebase Admin SDK", ok: envStatus.firebaseAdmin },
            { label: "Weather Telemetry API", ok: envStatus.weatherApi },
            { label: "News API / GNews Feeds", ok: envStatus.newsApis },
            {
              label: `Geocoding Provider (${envStatus.geocoding || "nominatim"})`,
              ok: true,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="p-3 rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/10 flex items-center justify-between gap-2"
            >
              <span className="font-semibold text-[#302139]">{item.label}</span>
              <StatusPill
                label={item.ok ? "Configured" : "Not Set"}
                tone={item.ok ? "success" : "warning"}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Add / Update Configuration Form */}
      {canWrite && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5 space-y-4 shadow-xs"
        >
          <h3 className="font-serif font-bold text-base text-[#302139] flex items-center gap-2">
            <Settings className="h-4 w-4 text-[#6D2E5B]" /> Upsert Operational Configuration
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">
                Config Key
              </label>
              <input
                type="text"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="e.g. sos_escalation_timeout_mins"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-[#FFF9F6]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">
                Category
              </label>
              <select
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white"
              >
                {CONFIG_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">
                JSON / Scalar Value
              </label>
              <input
                type="text"
                value={valueInput}
                onChange={(e) => setValueInput(e.target.value)}
                placeholder='{"enabled": true}'
                className="w-full px-3 py-2 rounded-xl border border-gray-200 font-mono bg-[#FFF9F6]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">
                Description
              </label>
              <input
                type="text"
                value={descInput}
                onChange={(e) => setDescInput(e.target.value)}
                placeholder="Operational purpose..."
                className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-[#FFF9F6]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={isSensitive}
                onChange={(e) => setIsSensitive(e.target.checked)}
              />
              <span>Mask value in UI reads (sensitive setting)</span>
            </label>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#6D2E5B] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#582449] disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" /> {saving ? "Saving..." : "Save Configuration"}
            </button>
          </div>
        </form>
      )}

      {/* Existing Configurations Table */}
      <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-serif font-bold text-sm text-[#302139]">
            Stored Database Configurations ({data?.configs?.length || 0})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FFF9F6] text-[10px] uppercase text-muted-foreground font-bold">
              <tr>
                <th className="p-3.5">Key</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Value</th>
                <th className="p-3.5">Description</th>
                <th className="p-3.5">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(data?.configs || []).length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground">
                    No custom system configuration entries stored yet.
                  </td>
                </tr>
              ) : (
                data.configs.map((c: any) => (
                  <tr key={c.id}>
                    <td className="p-3.5 font-mono font-bold text-[#302139]">{c.key}</td>
                    <td className="p-3.5">
                      <StatusPill label={c.category} tone="plum" />
                    </td>
                    <td className="p-3.5 font-mono text-[11px]">{JSON.stringify(c.value_json)}</td>
                    <td className="p-3.5 text-muted-foreground">{c.description || "—"}</td>
                    <td className="p-3.5 text-muted-foreground">
                      {new Date(c.updated_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
