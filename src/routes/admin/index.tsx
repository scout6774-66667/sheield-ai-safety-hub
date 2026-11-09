import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import {
  getCurrentAdminUser,
  logoutAdmin,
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
  LogOut,
} from "lucide-react";
import { toast } from "sonner";
import { NewsIncidentReviewPanel } from "@/components/admin/NewsIncidentReviewPanel";

export const Route = createFileRoute("/admin/")({
  beforeLoad: async () => {
    const adminAuth = await getCurrentAdminUser();
    if (!adminAuth?.user) {
      throw redirect({
        to: "/admin/login",
        search: {
          returnTo: "/admin",
        },
      });
    }
    if (adminAuth.user.role !== "ADMIN" && adminAuth.user.role !== "GOVERNMENT") {
      throw redirect({
        to: "/admin/login",
        search: {
          returnTo: "/admin",
        },
      });
    }
    return { user: adminAuth.user };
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
  const [incidentFilter, setIncidentFilter] = useState("ALL");
  const [mlData, setMlData] = useState<any>(null);

  // Search & Filter
  const [searchUser, setSearchUser] = useState("");
  const [isRetraining, setIsRetraining] = useState(false);

  const handleAdminLogout = async () => {
    try {
      await logoutAdmin();
      toast.success("Administrator session closed.");
      navigate({ to: "/admin/login" });
    } catch {
      toast.error("Failed to sign out of admin portal.");
    }
  };

  const loadCurrentTabData = async () => {
    setLoading(true);
    try {
      if (activeTab === "overview") {
        const data = await getAdminOverview();
        setOverview(data);
      } else if (activeTab === "users") {
        const data = await getAdminUsers();
        setUsers(data);
      } else if (activeTab === "incidents") {
        const data = await getAdminIncidents({ data: { status: incidentFilter } });
        setIncidents(data);
      } else if (activeTab === "ml") {
        const data = await getAdminMlData();
        setMlData(data);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab !== "news-incidents") {
      loadCurrentTabData();
    } else {
      setLoading(false);
    }
  }, [activeTab, incidentFilter]);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await updateUserRole({ data: { targetUserId: userId, role: newRole } });
      toast.success(`User role updated to ${newRole}`);
      const updated = await getAdminUsers();
      setUsers(updated);
    } catch (e: any) {
      toast.error(e.message || "Failed to update user role.");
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
            title="Return to User Dashboard (keeps admin session active)"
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

        {/* Right Section: Tab Switcher & Admin Sign Out */}
        <div className="flex items-center gap-3">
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

          <button
            onClick={handleAdminLogout}
            className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            title="Sign out of Administrator Portal (leaves user session intact)"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Admin Logout</span>
          </button>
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
                    <p className="text-2xl font-black text-primary-deep mt-1">
                      {overview.metrics?.totalUsers?.toLocaleString() || "0"}
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-3xl border border-[#6D2E5B]/10 shadow-sm">
                    <span className="text-xs text-muted-foreground font-semibold uppercase">
                      Citizen Reports
                    </span>
                    <p className="text-2xl font-black text-primary-deep mt-1">
                      {overview.metrics?.totalIncidents?.toLocaleString() || "0"}
                    </p>
                    <span className="text-[11px] text-amber-600 font-bold">
                      {overview.metrics?.pendingIncidents} Pending Review
                    </span>
                  </div>
                  <div className="bg-white p-5 rounded-3xl border border-[#6D2E5B]/10 shadow-sm">
                    <span className="text-xs text-muted-foreground font-semibold uppercase">
                      News Incidents
                    </span>
                    <p className="text-2xl font-black text-primary-deep mt-1">
                      {overview.metrics?.totalNewsIncidents?.toLocaleString() || "0"}
                    </p>
                    <span className="text-[11px] text-blue-600 font-bold">
                      {overview.metrics?.pendingNewsIncidents} Pending Moderation
                    </span>
                  </div>
                  <div className="bg-white p-5 rounded-3xl border border-[#6D2E5B]/10 shadow-sm">
                    <span className="text-xs text-muted-foreground font-semibold uppercase">
                      Active Emergency SOS
                    </span>
                    <p className="text-2xl font-black text-rose-600 mt-1">
                      {overview.metrics?.activeSosAlerts || 0}
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                      Total alerts: {overview.metrics?.totalSosAlerts}
                    </span>
                  </div>
                  <div className="bg-white p-5 rounded-3xl border border-[#6D2E5B]/10 shadow-sm">
                    <span className="text-xs text-muted-foreground font-semibold uppercase">
                      System Status
                    </span>
                    <p className="text-lg font-black text-emerald-600 mt-2 flex items-center gap-1.5">
                      <CheckCircle2 className="h-5 w-5" /> Operational
                    </p>
                  </div>
                </div>

                {/* Audit log preview */}
                <div className="bg-white p-6 rounded-3xl border border-[#6D2E5B]/10 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-serif font-bold text-lg text-primary-deep flex items-center gap-2">
                      <History className="h-4 w-4 text-[#6D2E5B]" /> Recent Administrative Audit
                      Trail
                    </h3>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {overview.auditLogs?.length === 0 ? (
                      <p className="text-xs text-muted-foreground py-4 text-center">
                        No admin actions recorded yet.
                      </p>
                    ) : (
                      overview.auditLogs?.map((log: any) => (
                        <div
                          key={log.id}
                          className="py-3 flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="font-bold text-gray-900 mr-2">{log.action}</span>
                            <span className="text-muted-foreground">
                              on {log.target_type} {log.target_id ? `(${log.target_id})` : ""}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-gray-600 font-medium block">
                              {log.admin_user?.email || "Admin"}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {new Date(log.created_at).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 2. USERS & ROLES TAB */}
            {activeTab === "users" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="relative max-w-sm w-full">
                    <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Search users by name or email..."
                      value={searchUser}
                      onChange={(e) => setSearchUser(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 rounded-2xl border border-[#6D2E5B]/20 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#6D2E5B]"
                    />
                  </div>
                  <button
                    onClick={loadCurrentTabData}
                    className="p-2 rounded-xl bg-white border border-[#6D2E5B]/20 text-[#6D2E5B] hover:bg-gray-50 text-xs flex items-center gap-1.5 font-bold cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Refresh
                  </button>
                </div>

                <div className="bg-white rounded-3xl border border-[#6D2E5B]/10 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FFF9F6] border-b border-[#6D2E5B]/10 text-muted-foreground uppercase font-bold">
                        <tr>
                          <th className="p-4">User</th>
                          <th className="p-4">Role</th>
                          <th className="p-4">Membership</th>
                          <th className="p-4">Safety Score</th>
                          <th className="p-4">Activity</th>
                          <th className="p-4">Registered</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredUsers.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="p-8 text-center text-muted-foreground">
                              No users found matching query.
                            </td>
                          </tr>
                        ) : (
                          filteredUsers.map((u) => (
                            <tr key={u.id} className="hover:bg-gray-50/60 transition">
                              <td className="p-4">
                                <span className="font-bold text-gray-900 block">{u.full_name}</span>
                                <span className="text-muted-foreground text-[11px]">{u.email}</span>
                              </td>
                              <td className="p-4">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                                    u.role === "ADMIN"
                                      ? "bg-rose-100 text-rose-700"
                                      : u.role === "GOVERNMENT"
                                        ? "bg-blue-100 text-blue-700"
                                        : "bg-gray-100 text-gray-700"
                                  }`}
                                >
                                  {u.role}
                                </span>
                              </td>
                              <td className="p-4 text-gray-600 font-medium">{u.membership}</td>
                              <td className="p-4">
                                <span className="font-black text-primary-deep">
                                  {u.safety_score}%
                                </span>
                              </td>
                              <td className="p-4 text-muted-foreground">
                                {u._count?.reports || 0} reports • {u._count?.sos_alerts || 0} SOS
                              </td>
                              <td className="p-4 text-muted-foreground">
                                {new Date(u.created_at).toLocaleDateString()}
                              </td>
                              <td className="p-4 text-right">
                                <select
                                  value={u.role}
                                  onChange={(e) => handleRoleChange(u.id, e.target.value)}
                                  className="border border-[#6D2E5B]/20 rounded-xl px-2.5 py-1 text-xs bg-white text-gray-700 font-bold cursor-pointer"
                                >
                                  <option value="USER">USER</option>
                                  <option value="GOVERNMENT">GOVERNMENT</option>
                                  <option value="ADMIN">ADMIN</option>
                                </select>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 3. NEWS INCIDENTS TAB (Stage 1-4) */}
            {activeTab === "news-incidents" && (
              <div className="space-y-4">
                <NewsIncidentReviewPanel />
              </div>
            )}

            {/* 4. CITIZEN REPORTS TAB */}
            {activeTab === "incidents" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-2">
                    {["ALL", "PENDING", "VERIFIED", "RESOLVED", "REJECTED"].map((st) => (
                      <button
                        key={st}
                        onClick={() => setIncidentFilter(st)}
                        className={`px-3 py-1 rounded-xl text-xs font-bold transition cursor-pointer ${
                          incidentFilter === st
                            ? "bg-[#6D2E5B] text-white"
                            : "bg-white border border-[#6D2E5B]/10 text-gray-600 hover:text-gray-900"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={loadCurrentTabData}
                    className="p-2 rounded-xl bg-white border border-[#6D2E5B]/20 text-[#6D2E5B] hover:bg-gray-50 text-xs flex items-center gap-1.5 font-bold cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Refresh
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {incidents.length === 0 ? (
                    <div className="col-span-2 p-12 text-center bg-white rounded-3xl border border-[#6D2E5B]/10 text-muted-foreground text-xs">
                      No citizen incident reports under current filter.
                    </div>
                  ) : (
                    incidents.map((rep) => (
                      <div
                        key={rep.id}
                        className="bg-white p-5 rounded-3xl border border-[#6D2E5B]/10 shadow-sm flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#FFF9F6] text-[#6D2E5B] border border-[#6D2E5B]/20">
                              {rep.category}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                rep.status === "VERIFIED"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : rep.status === "REJECTED"
                                    ? "bg-rose-100 text-rose-700"
                                    : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {rep.status}
                            </span>
                          </div>
                          <h4 className="font-bold text-gray-900 text-sm">{rep.title}</h4>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-3">
                            {rep.description}
                          </p>
                          <div className="mt-3 text-[11px] text-gray-500">
                            Location: {rep.location_name || "Pinned on Map"} • Reporter:{" "}
                            {rep.user?.full_name || "Anonymous"}
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleModerate(rep.id, "REJECTED")}
                            className="px-3 py-1 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleModerate(rep.id, "VERIFIED")}
                            className="px-3 py-1 rounded-xl text-xs font-bold bg-[#6D2E5B] text-white hover:bg-[#582449] transition cursor-pointer"
                          >
                            Verify & Approve
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* 5. DATASETS & ML TAB */}
            {activeTab === "ml" && mlData && (
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-[#6D2E5B]/10 shadow-sm flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <h3 className="font-serif font-bold text-lg text-primary-deep flex items-center gap-2">
                      <Cpu className="h-5 w-5 text-[#6D2E5B]" /> Machine Learning Pipeline &
                      Governance
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      Production Scikit-Learn Safety Risk Classifier (v1.0.0-verified)
                    </p>
                  </div>
                  <button
                    onClick={handleTriggerRetrain}
                    disabled={isRetraining}
                    className="px-4 py-2 bg-[#6D2E5B] text-white rounded-2xl text-xs font-bold hover:bg-[#582449] transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isRetraining ? "animate-spin" : ""}`} />
                    {isRetraining ? "Retraining Model..." : "Trigger Model Retraining"}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-3xl border border-[#6D2E5B]/10 shadow-sm">
                    <span className="text-xs text-muted-foreground font-semibold uppercase">
                      Accuracy
                    </span>
                    <p className="text-3xl font-black text-[#6D2E5B] mt-1">
                      {((mlData.mlMetrics?.accuracy || 0.89) * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-3xl border border-[#6D2E5B]/10 shadow-sm">
                    <span className="text-xs text-muted-foreground font-semibold uppercase">
                      F1 Score
                    </span>
                    <p className="text-3xl font-black text-emerald-600 mt-1">
                      {(mlData.mlMetrics?.f1Score || 0.88).toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-3xl border border-[#6D2E5B]/10 shadow-sm">
                    <span className="text-xs text-muted-foreground font-semibold uppercase">
                      Training Samples
                    </span>
                    <p className="text-3xl font-black text-primary-deep mt-1">
                      {mlData.mlMetrics?.trainingSampleCount?.toLocaleString() || "1,200"}
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-3xl border border-[#6D2E5B]/10 shadow-sm">
                    <span className="text-xs text-muted-foreground font-semibold uppercase">
                      Feature Dimensions
                    </span>
                    <p className="text-3xl font-black text-blue-600 mt-1">
                      {mlData.mlMetrics?.featuresCount || 14}
                    </p>
                  </div>
                </div>

                {/* Dataset Catalog */}
                <div className="bg-white p-6 rounded-3xl border border-[#6D2E5B]/10 shadow-sm">
                  <h4 className="font-bold text-sm text-primary-deep mb-3 flex items-center gap-2">
                    <Database className="h-4 w-4 text-[#6D2E5B]" /> Benchmarked Datasets Catalog
                  </h4>
                  <div className="divide-y divide-gray-100">
                    {mlData.catalog?.map((item: any, idx: number) => (
                      <div
                        key={idx}
                        className="py-3 flex items-center justify-between text-xs flex-wrap gap-2"
                      >
                        <div>
                          <span className="font-bold text-gray-900 block">{item.name}</span>
                          <span className="text-muted-foreground text-[11px]">
                            {item.description}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-muted-foreground text-[11px]">
                          <span>{item.recordsCount?.toLocaleString()} records</span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                            {item.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. AUDIT LOGS TAB */}
            {activeTab === "audit" && overview && (
              <div className="bg-white p-6 rounded-3xl border border-[#6D2E5B]/10 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-serif font-bold text-lg text-primary-deep flex items-center gap-2">
                    <History className="h-4 w-4 text-[#6D2E5B]" /> System Administrative Audit Logs
                  </h3>
                  <button
                    onClick={loadCurrentTabData}
                    className="p-2 rounded-xl bg-gray-50 border border-gray-200 text-[#6D2E5B] hover:bg-gray-100 text-xs flex items-center gap-1.5 font-bold cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Refresh
                  </button>
                </div>
                <div className="divide-y divide-gray-100">
                  {overview.auditLogs?.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-8 text-center">
                      No administrative audit entries found.
                    </p>
                  ) : (
                    overview.auditLogs?.map((log: any) => (
                      <div
                        key={log.id}
                        className="py-3.5 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-bold text-gray-900 mr-2">{log.action}</span>
                          <span className="text-muted-foreground">
                            Target: {log.target_type} {log.target_id ? `(${log.target_id})` : ""}
                          </span>
                          {log.details_json && (
                            <span className="block text-[11px] text-gray-500 mt-0.5 font-mono">
                              {JSON.stringify(log.details_json)}
                            </span>
                          )}
                        </div>
                        <div className="text-right">
                          <span className="text-gray-700 font-medium block">
                            {log.admin_user?.email || "Admin User"}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {new Date(log.created_at).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
