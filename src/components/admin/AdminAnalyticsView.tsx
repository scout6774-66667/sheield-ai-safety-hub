import React, { useState, useEffect, useCallback } from "react";
import { Download, FileText, RefreshCw, Filter, Info } from "lucide-react";
import { toast } from "sonner";
import { getAnalyticsData } from "@/lib/admin-operations.server";
import { AdminLoadingSkeleton, StatusPill } from "./AdminUi";
import { downloadCsv } from "./admin-utils";

export const AdminAnalyticsView: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [startDate, setStartDate] = useState(() => {
    const d = new Date(Date.now() - 30 * 86400000);
    return d.toISOString().slice(0, 10);
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("ALL");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAnalyticsData({
        data: { startDate, endDate, city: city || undefined, category },
      });
      setData(res);
    } catch (err: any) {
      toast.error(err.message || "Failed to load analytics data.");
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, city, category]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleExportCsv = () => {
    if (!data) return;
    const rows: (string | number | null)[][] = [
      ["Metric", "Value", "Window Start", "Window End"],
      ["Emergency SOS Alerts", data.summary.sosCount, startDate, endDate],
      ["SOS Alerts Resolved", data.summary.sosResolvedCount, startDate, endDate],
      [
        "Average SOS Resolution (mins)",
        data.summary.avgSosResolutionMins ?? "N/A",
        startDate,
        endDate,
      ],
      ["Citizen Reports Received", data.summary.citizenReportsCount, startDate, endDate],
      [
        "Citizen Reports Verified/Resolved",
        data.summary.citizenReportsVerified,
        startDate,
        endDate,
      ],
      ["News Incidents Ingested", data.summary.newsIncidentsCount, startDate, endDate],
      ["News Incidents Approved", data.summary.newsIncidentsApproved, startDate, endDate],
      ["Journey Guardian Sessions", data.summary.journeysCount, startDate, endDate],
      ["New User Registrations", data.summary.newUsersCount, startDate, endDate],
      ["Community Posts", data.summary.communityPostsCount, startDate, endDate],
      ["Verified Safety Facilities", data.summary.facilitiesCount, startDate, endDate],
    ];
    downloadCsv(
      `sheield-government-report-${startDate}-to-${endDate}.csv`,
      rows[0] as string[],
      rows.slice(1),
    );
    toast.success("CSV report downloaded.");
  };

  const handlePrintPdf = () => {
    window.print();
  };

  if (loading && !data) return <AdminLoadingSkeleton rows={5} />;

  const s = data?.summary;

  return (
    <div className="space-y-6">
      {/* Filters & Export Controls */}
      <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-4 flex flex-wrap items-end justify-between gap-4 shadow-xs">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">
              From Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-[#FFF9F6]"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">
              To Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-[#FFF9F6]"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">
              City / State Filter
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Delhi, Kolkata..."
              className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-[#FFF9F6]"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase text-muted-foreground mb-1">
              Report Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-[#FFF9F6]"
            >
              <option value="ALL">All Categories</option>
              <option value="HARASSMENT">Harassment</option>
              <option value="POOR_LIGHTING">Poor Lighting</option>
              <option value="SUSPICIOUS_ACTIVITY">Suspicious Activity</option>
              <option value="UNSAFE_ROAD">Unsafe Road</option>
              <option value="TRANSPORT_ISSUE">Transport Issue</option>
              <option value="INFRASTRUCTURE">Infrastructure</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <button
            type="button"
            onClick={loadAnalytics}
            className="px-3.5 py-1.5 rounded-xl bg-[#6D2E5B] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#582449]"
          >
            <Filter className="h-3.5 w-3.5" /> Apply
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadAnalytics}
            className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold hover:bg-gray-50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!data}
            className="px-3.5 py-1.5 rounded-xl border border-[#6D2E5B]/20 bg-[#FFF9F6] text-[#6D2E5B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#6D2E5B]/10"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            disabled={!data}
            className="px-3.5 py-1.5 rounded-xl bg-[#302139] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-black"
          >
            <FileText className="h-3.5 w-3.5" /> Print / Save PDF
          </button>
        </div>
      </div>

      {/* Data Provenance Notice */}
      <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
        <div>
          <span className="font-bold">Data Provenance & Scope Disclosure: </span>
          {data?.dataProvenanceNotice}
        </div>
      </div>

      {/* Summary Metrics */}
      {s && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5">
            <span className="text-[11px] font-bold uppercase text-muted-foreground">
              Emergency SOS Volume
            </span>
            <p className="text-2xl font-black text-[#302139] mt-1">{s.sosCount}</p>
            <p className="text-[11px] text-muted-foreground mt-1">
              {s.sosResolvedCount} resolved • Avg resolution:{" "}
              {s.avgSosResolutionMins !== null ? `${s.avgSosResolutionMins} mins` : "N/A"}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5">
            <span className="text-[11px] font-bold uppercase text-muted-foreground">
              Citizen Report Verification
            </span>
            <p className="text-2xl font-black text-[#6D2E5B] mt-1">
              {s.citizenReportsVerified} / {s.citizenReportsCount}
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">Verified or resolved reports</p>
          </div>
          <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5">
            <span className="text-[11px] font-bold uppercase text-muted-foreground">
              News Incident Pipeline
            </span>
            <p className="text-2xl font-black text-[#302139] mt-1">
              {s.newsIncidentsApproved} / {s.newsIncidentsCount}
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">Approved public incidents</p>
          </div>
          <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5">
            <span className="text-[11px] font-bold uppercase text-muted-foreground">
              Commute & Community Activity
            </span>
            <p className="text-2xl font-black text-emerald-700 mt-1">{s.journeysCount} journeys</p>
            <p className="text-[11px] text-muted-foreground mt-1">
              {s.newUsersCount} new users • {s.communityPostsCount} community posts
            </p>
          </div>
        </div>
      )}

      {/* Detailed Operational Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-serif font-bold text-sm text-[#302139]">
              Emergency SOS Records in Window
            </h3>
            <StatusPill label={`${data?.sosAlerts?.length || 0} records`} tone="plum" />
          </div>
          <div className="overflow-x-auto max-h-80">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFF9F6] text-[10px] uppercase text-muted-foreground">
                <tr>
                  <th className="p-2.5">Trigger</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Location</th>
                  <th className="p-2.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(data?.sosAlerts || []).slice(0, 25).map((a: any) => (
                  <tr key={a.id}>
                    <td className="p-2.5 font-semibold">{a.trigger_type}</td>
                    <td className="p-2.5">{a.response_status || a.status}</td>
                    <td className="p-2.5 text-muted-foreground truncate max-w-[160px]">
                      {a.location_address || "Unspecified"}
                    </td>
                    <td className="p-2.5 text-muted-foreground">
                      {new Date(a.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-serif font-bold text-sm text-[#302139]">
              Citizen Reports in Window
            </h3>
            <StatusPill label={`${data?.citizenReports?.length || 0} records`} tone="plum" />
          </div>
          <div className="overflow-x-auto max-h-80">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFF9F6] text-[10px] uppercase text-muted-foreground">
                <tr>
                  <th className="p-2.5">Category</th>
                  <th className="p-2.5">Severity</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Location</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(data?.citizenReports || []).slice(0, 25).map((r: any) => (
                  <tr key={r.id}>
                    <td className="p-2.5 font-semibold">{r.category}</td>
                    <td className="p-2.5">{r.severity}</td>
                    <td className="p-2.5">{r.status}</td>
                    <td className="p-2.5 text-muted-foreground truncate max-w-[160px]">
                      {r.location_name || "Map pin"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
