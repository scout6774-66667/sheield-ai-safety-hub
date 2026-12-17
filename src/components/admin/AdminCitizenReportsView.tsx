import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  AlertTriangle,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Flag,
  MapPin,
  ShieldAlert,
  Clock,
  ExternalLink,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";
import { getAdminIncidents } from "@/lib/admin.server";
import { moderateCitizenReport } from "@/lib/admin-operations.server";
import { hasAdminPermission } from "@/lib/admin-rbac";
import type { AdminSessionUser } from "@/lib/admin-types";
import { AdminEmptyState, AdminLoadingSkeleton, StatusPill } from "./AdminUi";

const REPORT_CATEGORIES = [
  "POOR_LIGHTING",
  "SUSPICIOUS_ACTIVITY",
  "HARASSMENT",
  "UNSAFE_ROAD",
  "TRANSPORT_ISSUE",
  "CROWDED_AREA",
  "MISSING_PERSON",
  "INFRASTRUCTURE",
  "SAFE_HAVEN",
  "OTHER",
];

interface AdminCitizenReportsViewProps {
  currentAdmin: AdminSessionUser;
  globalSearch: string;
}

export const AdminCitizenReportsView: React.FC<AdminCitizenReportsViewProps> = ({
  currentAdmin,
  globalSearch,
}) => {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedReport, setSelectedReport] = useState<any | null>(null);

  const [notes, setNotes] = useState("");
  const [clarification, setClarification] = useState("");
  const [busy, setBusy] = useState(false);

  const canModerate = hasAdminPermission(
    currentAdmin.role,
    "reports:moderate",
    currentAdmin.customPermissions,
  );

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAdminIncidents({ data: { status: statusFilter } });
      setReports(data);
      if (selectedReport) {
        const updated = data.find((r: any) => r.id === selectedReport.id);
        if (updated) setSelectedReport(updated);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load citizen reports.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, selectedReport?.id]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const filteredReports = useMemo(() => {
    const q = (search.trim() || globalSearch.trim()).toLowerCase();
    return reports.filter((r) => {
      if (categoryFilter !== "ALL" && r.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        r.title?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q) ||
        r.location_name?.toLowerCase().includes(q) ||
        r.category?.toLowerCase().includes(q)
      );
    });
  }, [reports, categoryFilter, search, globalSearch]);

  // Simple duplicate detection by normalized title+location
  const duplicateKeys = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of reports) {
      const key = `${(r.title || "").trim().toLowerCase()}::${(r.location_name || "").trim().toLowerCase()}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return counts;
  }, [reports]);

  const handleModerate = async (
    reportId: string,
    status: "PENDING" | "UNDER_REVIEW" | "VERIFIED" | "RESOLVED" | "REJECTED",
    extra?: { flagSpam?: boolean; category?: string },
  ) => {
    setBusy(true);
    try {
      await moderateCitizenReport({
        data: {
          reportId,
          status,
          notes: notes.trim() || undefined,
          clarificationRequest: clarification.trim() || undefined,
          flagSpam: extra?.flagSpam,
          category: extra?.category,
        },
      });
      toast.success(`Citizen report marked ${status}.`);
      setNotes("");
      setClarification("");
      await loadReports();
    } catch (err: any) {
      toast.error(err.message || "Failed to moderate report.");
    } finally {
      setBusy(false);
    }
  };

  if (loading && reports.length === 0) return <AdminLoadingSkeleton rows={6} />;

  return (
    <div className="space-y-4">
      {/* Privacy & Doxxing Protection Notice */}
      <div className="bg-white rounded-2xl border border-[#6D2E5B]/15 p-3.5 flex items-center gap-2.5 text-xs text-[#302139]">
        <ShieldAlert className="h-4 w-4 text-[#6D2E5B] shrink-0" />
        <span>
          <strong>Privacy Safeguard:</strong> Reporter identities are restricted to authorized
          moderators and are stripped from public safety maps and community advisories.
        </span>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {["ALL", "PENDING", "UNDER_REVIEW", "VERIFIED", "RESOLVED", "REJECTED"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                statusFilter === st
                  ? "bg-[#6D2E5B] text-white"
                  : "bg-[#FFF9F6] border border-[#6D2E5B]/15 text-[#302139]"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, location..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-[#6D2E5B]/15 bg-[#FFF9F6] text-xs"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-[#6D2E5B]/15 bg-white text-xs font-semibold"
          >
            <option value="ALL">All Categories</option>
            {REPORT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={loadReports}
            className="px-3 py-1.5 rounded-xl border border-[#6D2E5B]/20 bg-white text-[#6D2E5B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
      </div>

      {/* Split View: Reports List + Moderation Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 h-fit">
          {filteredReports.length === 0 ? (
            <div className="md:col-span-2">
              <AdminEmptyState
                title="No Citizen Reports Found"
                description="No reports match the selected status, category, or search filter."
                icon={AlertTriangle}
              />
            </div>
          ) : (
            filteredReports.map((rep) => {
              const dupKey = `${(rep.title || "").trim().toLowerCase()}::${(rep.location_name || "").trim().toLowerCase()}`;
              const isPotentialDup = (duplicateKeys.get(dupKey) || 0) > 1;
              const isSelected = selectedReport?.id === rep.id;
              return (
                <div
                  key={rep.id}
                  onClick={() => setSelectedReport(rep)}
                  className={`bg-white rounded-2xl border p-4 cursor-pointer transition flex flex-col justify-between ${
                    isSelected
                      ? "border-[#6D2E5B] ring-2 ring-[#6D2E5B]/15"
                      : "border-[#6D2E5B]/10 hover:border-[#6D2E5B]/30"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                      <StatusPill label={rep.category} tone="plum" />
                      <StatusPill
                        label={rep.status}
                        tone={
                          rep.status === "VERIFIED" || rep.status === "RESOLVED"
                            ? "success"
                            : rep.status === "REJECTED"
                              ? "danger"
                              : "warning"
                        }
                      />
                    </div>
                    <h3 className="font-bold text-sm text-[#302139]">{rep.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {rep.description}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#6D2E5B]" />
                        {rep.location_name || "Pinned on Map"}
                      </span>
                      {isPotentialDup && <StatusPill label="Potential Duplicate" tone="warning" />}
                      {rep.is_flagged_spam && <StatusPill label="Spam Flagged" tone="danger" />}
                    </div>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between text-[10px] text-muted-foreground">
                    <span>
                      {rep.verifications?.length || 0} confirmations • {rep.disputes?.length || 0}{" "}
                      disputes
                    </span>
                    <span>{new Date(rep.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Moderation Detail Panel */}
        <div className="bg-white rounded-2xl border border-[#6D2E5B]/15 p-5 shadow-xs h-fit sticky top-20">
          {!selectedReport ? (
            <div className="text-center py-12 text-xs text-muted-foreground">
              Select a citizen report to inspect evidence, verify location, check duplicates, or
              record moderation decisions.
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="border-b border-gray-100 pb-3">
                <div className="flex items-center justify-between gap-2">
                  <StatusPill label={selectedReport.severity} tone="warning" />
                  <StatusPill label={selectedReport.status} tone="plum" />
                </div>
                <h3 className="font-serif font-bold text-base text-[#302139] mt-2">
                  {selectedReport.title}
                </h3>
                <p className="text-xs text-gray-700 mt-1.5 whitespace-pre-wrap">
                  {selectedReport.description}
                </p>
              </div>

              <div className="bg-[#FFF9F6] rounded-xl p-3 space-y-1 border border-[#6D2E5B]/10">
                <div>
                  <strong>Reporter:</strong> {selectedReport.user?.full_name || "Anonymous"} (
                  {selectedReport.user?.email || "Hidden"})
                </div>
                <div>
                  <strong>Location:</strong> {selectedReport.location_name || "Not specified"}
                  {selectedReport.latitude != null && selectedReport.longitude != null
                    ? ` (${selectedReport.latitude.toFixed(4)}, ${selectedReport.longitude.toFixed(4)})`
                    : ""}
                </div>
                <div>
                  <strong>Flags:</strong> {selectedReport.flags?.length || 0} •{" "}
                  <strong>Disputes:</strong> {selectedReport.disputes?.length || 0}
                </div>
                {selectedReport.evidence_url && (
                  <a
                    href={selectedReport.evidence_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#6D2E5B] font-bold hover:underline mt-1"
                  >
                    <ExternalLink className="h-3 w-3" /> Inspect Attached Evidence
                  </a>
                )}
              </div>

              {canModerate && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">
                      Recategorize
                    </label>
                    <select
                      value={selectedReport.category}
                      disabled={busy}
                      onChange={(e) =>
                        handleModerate(selectedReport.id, selectedReport.status, {
                          category: e.target.value,
                        })
                      }
                      className="w-full px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold"
                    >
                      {REPORT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">
                      Moderation Notes
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add verification reasoning or internal audit note..."
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">
                      Request Clarification (Optional)
                    </label>
                    <input
                      type="text"
                      value={clarification}
                      onChange={(e) => setClarification(e.target.value)}
                      placeholder="Message to reporter requesting details..."
                      className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleModerate(selectedReport.id, "UNDER_REVIEW")}
                      className="px-3 py-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <MessageSquare className="h-3.5 w-3.5" /> Under Review
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handleModerate(selectedReport.id, selectedReport.status, {
                          flagSpam: !selectedReport.is_flagged_spam,
                        })
                      }
                      className="px-3 py-2 rounded-xl border border-gray-200 text-gray-700 font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Flag className="h-3.5 w-3.5" />
                      {selectedReport.is_flagged_spam ? "Unflag Spam" : "Flag Spam"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleModerate(selectedReport.id, "REJECTED")}
                      className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleModerate(selectedReport.id, "VERIFIED")}
                      className="px-3 py-2 rounded-xl bg-[#6D2E5B] text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verify
                    </button>
                  </div>
                </div>
              )}

              {/* Verification History */}
              <div>
                <h4 className="font-bold text-[#302139] mb-1.5 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#6D2E5B]" /> Verification History
                </h4>
                {!Array.isArray(selectedReport.moderation_history) ||
                selectedReport.moderation_history.length === 0 ? (
                  <p className="text-[11px] text-muted-foreground">No moderation history yet.</p>
                ) : (
                  <div className="space-y-1.5 max-h-44 overflow-y-auto">
                    {selectedReport.moderation_history.map((h: any, idx: number) => (
                      <div key={idx} className="p-2 rounded-xl bg-gray-50 border border-gray-100">
                        <div className="font-bold text-[#302139]">
                          {h.previousStatus} → {h.newStatus}
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          By {h.reviewerName} • {new Date(h.timestamp).toLocaleString()}
                        </div>
                        {h.notes && <div className="text-[11px] mt-0.5">{h.notes}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
