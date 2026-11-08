import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { getCurrentUser } from "@/lib/auth.server";
import {
  getAdminOverview,
  getAdminUsers,
  updateUserRole,
  getAdminIncidents,
  moderateIncident,
  getAdminMlData,
  triggerRetrain,
} from "@/lib/admin.server";
import { useState, useEffect } from "react";
import {
  Shield,
  Users,
  AlertTriangle,
  Database,
  Cpu,
  History,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Search,
  ExternalLink,
  ArrowLeft,
  Lock,
  Sparkles,
  Newspaper,
} from "lucide-react";
import { toast } from "sonner";
import { NewsIncidentReviewPanel } from "@/components/admin/NewsIncidentReviewPanel";

export const Route = createFileRoute("/admin")({
  beforeLoad: async () => {
    const auth = await getCurrentUser();
    if (!auth?.user) {
      throw redirect({
        to: "/login",
        search: {
          redirect: "/admin",
        },
      });
    }
    if (auth.user.role !== "ADMIN" && auth.user.role !== "GOVERNMENT") {
      throw redirect({ to: "/dashboard" });
    }
    return { user: auth.user };
  },
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<
    "overview" | "users" | "news-incidents" | "incidents" | "ml" | "audit"
  >("overview");
  const [loading, setLoading] = useState(true);

  // Data states
  const [overview, setOverview] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [incidents, setIncidents] = useState<any[]>([]);
  const [mlData, setMlData] = useState<any>(null);
  const [isRetraining, setIsRetraining] = useState(false);
  const [incidentFilter, setIncidentFilter] = useState("ALL");
  const [searchUser, setSearchUser] = useState("");

  const loadCurrentTabData = async () => {
    try {
      setLoading(true);
      if (activeTab === "overview") {
        const data = await getAdminOverview();
        setOverview(data);
      } else if (activeTab === "users") {
        const data = await getAdminUsers();
        setUsers(data);
      } else if (activeTab === "news-incidents") {
        // NewsIncidentReviewPanel manages its own sub-queries
        setLoading(false);
        return;
      } else if (activeTab === "incidents") {
        const data = await getAdminIncidents({ data: { status: incidentFilter } });
        setIncidents(data);
      } else if (activeTab === "ml") {
        const data = await getAdminMlData();
        setMlData(data);
      } else if (activeTab === "audit") {
        const data = await getAdminOverview();
        setOverview(data);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load admin module data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCurrentTabData();
  }, [activeTab, incidentFilter]);

  const handleRoleChange = async (targetUserId: string, newRole: string) => {
    try {
      await updateUserRole({ data: { targetUserId, role: newRole } });
      toast.success("User role updated successfully.");
      const updated = await getAdminUsers();
      setUsers(updated);
    } catch (e: any) {
      toast.error(e.message || "Could not update user role.");
    }
  };

  const handleModerate = async (reportId: string, status: "VERIFIED" | "RESOLVED" | "REJECTED") => {
    try {
      await moderateIncident({ data: { reportId, status } });
      toast.success(`Incident marked as ${status}.`);
      const updated = await getAdminIncidents({ data: { status: incidentFilter } });
      setIncidents(updated);
    } catch (e: any) {
      toast.error(e.message || "Failed to update incident.");
    }
  };

  const handleTriggerRetrain = async () => {
    setIsRetraining(true);
    toast.info("Triggering Scikit-Learn training pipeline in background...");
    try {
      const res = await triggerRetrain();
      if (res && res.success) {
        toast.success(`Model retraining complete! New metrics loaded.`);
        const data = await getAdminMlData();
        setMlData(data);
      } else {
        toast.error("Retraining failed.");
      }
    } catch (err: any) {
      toast.error(err.message || "Pipeline error.");
    } finally {
      setIsRetraining(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = searchUser.toLowerCase();
    return (
      (u.full_name && u.full_name.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-[#FFF9F6] text-[#302139] flex flex-col font-sans antialiased">
      {/* Top Admin Header */}
      <header className="bg-white border-b border-[#6D2E5B]/10 px-6 py-4 flex items-center justify-between sticky top-0 z-40 shadow-xs">
        <div className="flex items-center gap-4">
          <Link
            to="/dashboard"
            className="p-2 rounded-xl bg-gray-50 border border-gray-200 text-[#6D2E5B] hover:bg-gray-100 transition"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-lg text-primary-deep">SHEield AI</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-rose-100 text-rose-700 border border-rose-200 flex items-center gap-1">
                <Lock className="h-3 w-3" /> Admin & Govt Console
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Institutional safety governance, dataset administration, and ML operations
            </p>
          </div>
        </div>

        {/* Tab Switcher Pills */}
        <div className="hidden md:flex items-center gap-1 bg-[#FFF9F6] p-1 rounded-2xl border border-[#6D2E5B]/10 text-xs">
          {[
            { id: "overview", label: "Overview", icon: Shield },
            { id: "users", label: "Users & Roles", icon: Users },
            { id: "news-incidents", label: "News Incidents", icon: Newspaper },
            { id: "incidents", label: "Citizen Reports", icon: AlertTriangle },
            { id: "ml", label: "Datasets & ML", icon: Cpu },
            { id: "audit", label: "Audit Logs", icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? "bg-[#6D2E5B] text-white shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="p-6 max-w-7xl w-full mx-auto flex-1">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-16 text-[#6D2E5B]">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#6D2E5B]" />
            <p className="mt-4 text-xs font-semibold">Loading administrative telemetry...</p>
          </div>
        ) : (
          <>
            {/* 1. OVERVIEW TAB */}
            {activeTab === "overview" && overview && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div className="bg-white p-5 rounded-3xl border border-[#6D2E5B]/10 shadow-sm">
                    <span className="text-xs text-muted-foreground font-semibold uppercase">
                      Total Registered Users
                    </span>
                    <span className="text-3xl font-extrabold text-[#302139] block mt-2">
                      {overview.metrics.totalUsers}
                    </span>
                    <span className="text-[11px] text-emerald-600 font-bold block mt-1">
                      Active Citizens &amp; Guardians
                    </span>
                  </div>

                  <div className="bg-white p-5 rounded-3xl border border-[#6D2E5B]/10 shadow-sm">
                    <span className="text-xs text-muted-foreground font-semibold uppercase">
                      Active SOS Alerts
                    </span>
                    <span className="text-3xl font-extrabold text-rose-600 block mt-2">
                      {overview.metrics.activeSosAlerts}
                    </span>
                    <span className="text-[11px] text-muted-foreground block mt-1">
                      {overview.metrics.totalSosAlerts} total alerts lifetime
                    </span>
                  </div>

                  <div className="bg-white p-5 rounded-3xl border border-[#6D2E5B]/10 shadow-sm">
                    <span className="text-xs text-muted-foreground font-semibold uppercase">
                      Pending Reports
                    </span>
                    <span className="text-3xl font-extrabold text-amber-600 block mt-2">
                      {overview.metrics.pendingIncidents}
                    </span>
                    <span className="text-[11px] text-muted-foreground block mt-1">
                      Awaiting moderator verification
                    </span>
                  </div>

                  <div
                    onClick={() => setActiveTab("news-incidents")}
                    className="bg-white p-5 rounded-3xl border border-purple-200 shadow-sm cursor-pointer hover:border-[#6D2E5B] transition"
                  >
                    <span className="text-xs text-purple-700 font-semibold uppercase flex items-center justify-between">
                      <span>News Incidents</span>
                      <Newspaper className="h-3.5 w-3.5 text-purple-600" />
                    </span>
                    <span className="text-3xl font-extrabold text-[#6D2E5B] block mt-2">
                      {overview.metrics.totalNewsIncidents || 0}
                    </span>
                    <span className="text-[11px] text-amber-600 font-bold block mt-1">
                      {overview.metrics.pendingNewsIncidents || 0} awaiting review &rarr;
                    </span>
                  </div>

                  <div className="bg-white p-5 rounded-3xl border border-[#6D2E5B]/10 shadow-sm">
                    <span className="text-xs text-muted-foreground font-semibold uppercase">
                      Total Incident Reports
                    </span>
                    <span className="text-3xl font-extrabold text-[#6D2E5B] block mt-2">
                      {overview.metrics.totalIncidents}
                    </span>
                    <span className="text-[11px] text-emerald-600 font-bold block mt-1">
                      Community Telemetry Synced
                    </span>
                  </div>
                </div>

                {/* Recent Audit Log Preview */}
                <div className="bg-white rounded-3xl p-6 border border-[#6D2E5B]/10 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-[#302139] flex items-center gap-2">
                    <History className="h-4 w-4 text-[#6D2E5B]" /> Recent Institutional Actions
                  </h3>
                  <div className="divide-y divide-gray-100 text-xs">
                    {overview.auditLogs && overview.auditLogs.length > 0 ? (
                      overview.auditLogs.map((log: any) => (
                        <div key={log.id} className="py-2.5 flex items-center justify-between">
                          <div>
                            <span className="font-bold text-[#302139]">{log.action}</span>
                            <span className="text-muted-foreground ml-2">
                              by {log.admin_user?.full_name || log.admin_user?.email || "Admin"}
                            </span>
                          </div>
                          <span className="text-gray-400 font-mono text-[10px]">
                            {new Date(log.created_at).toLocaleString()}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-400 italic py-2">No audit entries yet.</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 2. USERS MANAGEMENT TAB */}
            {activeTab === "users" && (
              <div className="bg-white rounded-3xl p-6 border border-[#6D2E5B]/10 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#302139]">Citizen & User Directory</h3>
                    <p className="text-xs text-muted-foreground">
                      Manage role-based permissions, governance badges, and user accounts.
                    </p>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchUser}
                      onChange={(e) => setSearchUser(e.target.value)}
                      placeholder="Search name or email..."
                      className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FFF9F6] text-[#817180] font-semibold border-b border-gray-100">
                      <tr>
                        <th className="py-3 px-4">User</th>
                        <th className="py-3 px-4">Role Permission</th>
                        <th className="py-3 px-4">Membership</th>
                        <th className="py-3 px-4">Safety Score</th>
                        <th className="py-3 px-4">SOS Dispatched</th>
                        <th className="py-3 px-4">Registered Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-700">
                      {filteredUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-gray-50/50">
                          <td className="py-3 px-4">
                            <span className="font-bold text-[#302139] block">
                              {u.full_name || "Unnamed"}
                            </span>
                            <span className="text-[11px] text-gray-500">{u.email}</span>
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={u.role}
                              onChange={(e) => handleRoleChange(u.id, e.target.value)}
                              className="text-xs font-bold px-2 py-1 rounded-lg border border-gray-200 bg-white"
                            >
                              <option value="USER">USER</option>
                              <option value="MODERATOR">MODERATOR</option>
                              <option value="GOVERNMENT">GOVERNMENT</option>
                              <option value="ADMIN">ADMIN</option>
                            </select>
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                              {u.membership}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-bold text-[#6D2E5B]">
                            {u.safety_score}/100
                          </td>
                          <td className="py-3 px-4 text-rose-600 font-bold">
                            {u._count?.sos_alerts || 0}
                          </td>
                          <td className="py-3 px-4 text-gray-400">
                            {new Date(u.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 2.5 NEWS INCIDENTS REVIEW TAB */}
            {activeTab === "news-incidents" && <NewsIncidentReviewPanel />}

            {/* 3. INCIDENT MODERATION TAB */}
            {activeTab === "incidents" && (
              <div className="bg-white rounded-3xl p-6 border border-[#6D2E5B]/10 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#302139]">
                      Incident Moderation Queue
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Verify, resolve, or dismiss citizen safety and harassment reports.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {["ALL", "PENDING", "VERIFIED", "RESOLVED", "REJECTED"].map((st) => (
                      <button
                        key={st}
                        onClick={() => setIncidentFilter(st)}
                        className={`px-3 py-1 text-[11px] font-bold rounded-xl transition cursor-pointer ${
                          incidentFilter === st
                            ? "bg-[#6D2E5B] text-white"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {incidents.length > 0 ? (
                    incidents.map((inc) => (
                      <div
                        key={inc.id}
                        className="p-4 rounded-2xl bg-gray-50/70 border border-gray-200 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#302139] text-sm">{inc.title}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                inc.severity === "CRITICAL"
                                  ? "bg-rose-100 text-rose-700"
                                  : inc.severity === "HIGH"
                                    ? "bg-orange-100 text-orange-700"
                                    : "bg-blue-100 text-blue-700"
                              }`}
                            >
                              {inc.severity}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-gray-200 text-gray-700">
                              {inc.category}
                            </span>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              inc.status === "VERIFIED"
                                ? "bg-emerald-50 text-emerald-700"
                                : inc.status === "RESOLVED"
                                  ? "bg-purple-50 text-purple-700"
                                  : inc.status === "REJECTED"
                                    ? "bg-red-50 text-red-700"
                                    : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {inc.status}
                          </span>
                        </div>

                        <p className="text-gray-700 text-xs">{inc.description}</p>

                        <div className="flex flex-wrap items-center justify-between text-[11px] text-gray-500 pt-2 border-t border-gray-200">
                          <div>
                            <strong>Location:</strong> {inc.location_name || "Kolkata"} (
                            {inc.latitude?.toFixed(4)}, {inc.longitude?.toFixed(4)}) &bull;
                            Reporter: {inc.user?.full_name || inc.user?.email || "Anonymous"}
                          </div>

                          <div className="flex items-center gap-2 mt-2 sm:mt-0">
                            {inc.status !== "VERIFIED" && (
                              <button
                                onClick={() => handleModerate(inc.id, "VERIFIED")}
                                className="px-3 py-1 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition"
                              >
                                Verify
                              </button>
                            )}
                            {inc.status !== "RESOLVED" && (
                              <button
                                onClick={() => handleModerate(inc.id, "RESOLVED")}
                                className="px-3 py-1 bg-[#6D2E5B] text-white font-bold rounded-lg hover:bg-[#582449] transition"
                              >
                                Resolve
                              </button>
                            )}
                            {inc.status !== "REJECTED" && (
                              <button
                                onClick={() => handleModerate(inc.id, "REJECTED")}
                                className="px-3 py-1 bg-rose-600 text-white font-bold rounded-lg hover:bg-rose-700 transition"
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground italic py-4">
                      No incident reports matching this status filter.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* 4. DATASETS & ML TAB */}
            {activeTab === "ml" && mlData && (
              <div className="space-y-6">
                {/* Model Metrics Card */}
                <div className="bg-white rounded-3xl p-6 border border-[#6D2E5B]/10 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-[#6D2E5B] uppercase tracking-wider block">
                        Genuine Scikit-Learn Model Telemetry
                      </span>
                      <h3 className="text-lg font-bold text-[#302139] mt-0.5">
                        Model Version:{" "}
                        {mlData.mlMetrics?.model_version || "safety-risk-ensemble-v1.0"}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Algorithm:{" "}
                        {mlData.mlMetrics?.algorithm ||
                          "Ensemble (RandomForest + GradientBoosting)"}
                      </p>
                    </div>

                    <button
                      onClick={handleTriggerRetrain}
                      disabled={isRetraining}
                      className="px-4 py-2 bg-[#6D2E5B] hover:bg-[#582449] text-white text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-xs cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`h-4 w-4 ${isRetraining ? "animate-spin" : ""}`} />
                      <span>
                        {isRetraining
                          ? "Retraining In Progress..."
                          : "Retrain Scikit-Learn Pipeline"}
                      </span>
                    </button>
                  </div>

                  {mlData.mlMetrics?.metrics && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                      <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100 text-center">
                        <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                          5-Fold CV F1 Score
                        </span>
                        <span className="text-xl font-extrabold text-[#6D2E5B] block mt-1">
                          {(mlData.mlMetrics.metrics.cv_f1_mean * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100 text-center">
                        <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                          Holdout Accuracy
                        </span>
                        <span className="text-xl font-extrabold text-emerald-600 block mt-1">
                          {(mlData.mlMetrics.metrics.holdout_accuracy * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100 text-center">
                        <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                          Precision (Weighted)
                        </span>
                        <span className="text-xl font-extrabold text-blue-600 block mt-1">
                          {(mlData.mlMetrics.metrics.holdout_precision * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100 text-center">
                        <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                          Recall (Weighted)
                        </span>
                        <span className="text-xl font-extrabold text-purple-600 block mt-1">
                          {(mlData.mlMetrics.metrics.holdout_recall * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Discovered Datasets Catalog */}
                <div className="bg-white rounded-3xl p-6 border border-[#6D2E5B]/10 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-[#302139] flex items-center gap-2">
                    <Database className="h-4 w-4 text-[#6D2E5B]" /> Discovered Multi-Modal Datasets
                  </h3>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FFF9F6] text-[#817180] font-semibold border-b border-gray-100">
                        <tr>
                          <th className="py-3 px-4">Dataset Name</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Format</th>
                          <th className="py-3 px-4">File Size</th>
                          <th className="py-3 px-4">Pipeline Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-gray-700">
                        {mlData.catalog && mlData.catalog.length > 0 ? (
                          mlData.catalog.map((cat: any) => (
                            <tr key={cat.id} className="hover:bg-gray-50/50">
                              <td className="py-3 px-4 font-bold text-[#302139]">{cat.name}</td>
                              <td className="py-3 px-4 font-semibold text-gray-600">
                                {cat.category}
                              </td>
                              <td className="py-3 px-4 font-mono uppercase text-[11px]">
                                {cat.format}
                              </td>
                              <td className="py-3 px-4 font-mono text-[11px]">{cat.size}</td>
                              <td className="py-3 px-4">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    cat.status === "ACTIVE"
                                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                      : "bg-blue-50 text-blue-700"
                                  }`}
                                >
                                  {cat.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="py-4 text-center text-gray-400 italic">
                              No datasets discovered.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 5. AUDIT LOGS TAB */}
            {activeTab === "audit" && overview && (
              <div className="bg-white rounded-3xl p-6 border border-[#6D2E5B]/10 shadow-sm space-y-4">
                <h3 className="text-base font-bold text-[#302139]">
                  System Administrative Audit Logs
                </h3>
                <p className="text-xs text-muted-foreground">
                  Tamper-evident logs of institutional actions, role assignments, and model training
                  events.
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FFF9F6] text-[#817180] font-semibold border-b border-gray-100">
                      <tr>
                        <th className="py-3 px-4">Action</th>
                        <th className="py-3 px-4">Admin Actor</th>
                        <th className="py-3 px-4">Target Type</th>
                        <th className="py-3 px-4">Target ID</th>
                        <th className="py-3 px-4">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-700">
                      {overview.auditLogs && overview.auditLogs.length > 0 ? (
                        overview.auditLogs.map((log: any) => (
                          <tr key={log.id} className="hover:bg-gray-50/50">
                            <td className="py-3 px-4 font-bold text-[#6D2E5B]">{log.action}</td>
                            <td className="py-3 px-4 text-gray-800">
                              {log.admin_user?.full_name || log.admin_user?.email || "Admin"}
                            </td>
                            <td className="py-3 px-4 font-mono text-[11px]">{log.target_type}</td>
                            <td className="py-3 px-4 font-mono text-[11px] text-gray-500">
                              {log.target_id || "—"}
                            </td>
                            <td className="py-3 px-4 text-gray-400">
                              {new Date(log.created_at).toLocaleString()}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="py-4 text-center text-gray-400 italic">
                            No audit records found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
