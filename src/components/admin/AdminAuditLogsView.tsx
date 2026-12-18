import React, { useState, useEffect, useCallback } from "react";
import {
  History,
  Search,
  RefreshCw,
  Download,
  ChevronLeft,
  ChevronRight,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { getAdminAuditLogs } from "@/lib/admin-operations.server";
import { AdminEmptyState, AdminLoadingSkeleton, StatusPill } from "./AdminUi";
import { downloadCsv } from "./admin-utils";

interface AdminAuditLogsViewProps {
  globalSearch: string;
}

export const AdminAuditLogsView: React.FC<AdminAuditLogsViewProps> = ({ globalSearch }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [targetType, setTargetType] = useState("ALL");
  const [outcome, setOutcome] = useState("ALL");
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<any | null>(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminAuditLogs({
        data: {
          search: search.trim() || globalSearch.trim() || undefined,
          targetType,
          outcome,
          page,
          pageSize: 25,
        },
      });
      setData(res);
    } catch (err: any) {
      toast.error(err.message || "Failed to load audit logs.");
    } finally {
      setLoading(false);
    }
  }, [search, globalSearch, targetType, outcome, page]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const handleExport = () => {
    if (!data?.logs?.length) return;
    const headers = [
      "Event ID",
      "Timestamp",
      "Administrator",
      "Role",
      "Action",
      "Target Type",
      "Target ID",
      "Outcome",
      "IP Address",
      "Details",
    ];
    const rows = data.logs.map((l: any) => [
      l.id,
      l.created_at,
      l.admin_user?.email || l.admin_user_id,
      l.actor_role || l.admin_user?.role || "",
      l.action,
      l.target_type,
      l.target_id || "",
      l.outcome || "SUCCESS",
      l.ip_address || "",
      l.details_json ? JSON.stringify(l.details_json) : "",
    ]);
    downloadCsv(`sheield-audit-logs-page-${page}.csv`, headers, rows);
    toast.success("Audit log CSV exported.");
  };

  if (loading && !data) return <AdminLoadingSkeleton rows={6} />;

  return (
    <div className="space-y-4">
      {/* Immutability Notice */}
      <div className="bg-white rounded-2xl border border-[#6D2E5B]/15 p-3.5 flex items-center gap-2.5 text-xs text-[#302139]">
        <Lock className="h-4 w-4 text-[#6D2E5B] shrink-0" />
        <span>
          <strong>Append-Only Governance Ledger:</strong> Audit records are immutable and cannot be
          modified or deleted through administrative console workflows.
        </span>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 max-w-xs min-w-[200px]">
            <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search action, admin email, target ID..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#6D2E5B]/15 bg-[#FFF9F6] text-xs"
            />
          </div>

          <select
            value={targetType}
            onChange={(e) => {
              setTargetType(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-[#6D2E5B]/15 bg-white text-xs font-semibold"
          >
            <option value="ALL">All Resources</option>
            {(data?.targetTypes || []).map((t: string) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={outcome}
            onChange={(e) => {
              setOutcome(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-[#6D2E5B]/15 bg-white text-xs font-semibold"
          >
            <option value="ALL">All Outcomes</option>
            <option value="SUCCESS">Success</option>
            <option value="FAILURE">Failure</option>
            <option value="DENIED">Denied</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="px-3.5 py-2 rounded-xl border border-[#6D2E5B]/20 bg-[#FFF9F6] text-[#6D2E5B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={loadLogs}
            className="px-3.5 py-2 rounded-xl border border-[#6D2E5B]/20 bg-white text-[#6D2E5B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
      </div>

      {/* Audit Table */}
      {(data?.logs || []).length === 0 ? (
        <AdminEmptyState
          title="No Audit Records Found"
          description="No administrative audit events match your current filters."
          icon={History}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFF9F6] border-b border-[#6D2E5B]/10 text-[10px] uppercase text-muted-foreground font-bold">
                <tr>
                  <th className="p-3.5">Action</th>
                  <th className="p-3.5">Resource</th>
                  <th className="p-3.5">Administrator</th>
                  <th className="p-3.5">Outcome</th>
                  <th className="p-3.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.logs.map((log: any) => (
                  <tr
                    key={log.id}
                    onClick={() => setSelectedLog(log)}
                    className="hover:bg-[#FFF9F6]/60 cursor-pointer transition"
                  >
                    <td className="p-3.5">
                      <span className="font-bold text-[#302139]">{log.action}</span>
                      <span className="block font-mono text-[10px] text-muted-foreground">
                        {log.id.slice(0, 8)}...
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className="font-semibold">{log.target_type}</span>
                      {log.target_id && (
                        <span className="block font-mono text-[10px] text-muted-foreground">
                          {log.target_id}
                        </span>
                      )}
                    </td>
                    <td className="p-3.5">
                      <span className="font-medium text-[#302139]">
                        {log.admin_user?.email || log.admin_user_id}
                      </span>
                      <span className="block text-[10px] text-[#6D2E5B] font-semibold">
                        {log.actor_role || log.admin_user?.role || "ADMIN"}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <StatusPill
                        label={log.outcome || "SUCCESS"}
                        tone={
                          log.outcome === "DENIED" || log.outcome === "FAILURE"
                            ? "danger"
                            : "success"
                        }
                      />
                    </td>
                    <td className="p-3.5 text-muted-foreground">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              Page {data.page} of {data.totalPages} ({data.total} total events)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-xl border border-gray-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <button
                type="button"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-xl border border-gray-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Inspection Modal */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#6D2E5B]/15 max-w-lg w-full p-6 space-y-3 text-xs shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h4 className="font-serif font-bold text-base text-[#302139]">
                Audit Event Inspection
              </h4>
              <StatusPill label={selectedLog.outcome || "SUCCESS"} tone="success" />
            </div>
            <div>
              <strong>Event ID:</strong> <span className="font-mono">{selectedLog.id}</span>
            </div>
            <div>
              <strong>Action:</strong> {selectedLog.action}
            </div>
            <div>
              <strong>Administrator:</strong> {selectedLog.admin_user?.email} (
              {selectedLog.actor_role || selectedLog.admin_user?.role})
            </div>
            <div>
              <strong>Resource:</strong> {selectedLog.target_type}{" "}
              {selectedLog.target_id ? `(${selectedLog.target_id})` : ""}
            </div>
            <div>
              <strong>Timestamp:</strong> {new Date(selectedLog.created_at).toLocaleString()}
            </div>
            <div>
              <strong>Context Payload:</strong>
              <pre className="mt-1 p-3 rounded-xl bg-[#FFF9F6] border border-gray-200 overflow-x-auto text-[11px]">
                {JSON.stringify(selectedLog.details_json || {}, null, 2)}
              </pre>
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 rounded-xl bg-[#6D2E5B] text-white font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
