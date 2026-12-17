import React, { useState } from "react";
import {
  Users,
  UserCheck,
  Siren,
  PhoneCall,
  AlertTriangle,
  Clock,
  Newspaper,
  FileSearch,
  Navigation,
  MessageSquareHeart,
  ShieldCheck,
  Activity,
  RefreshCw,
  ArrowUpRight,
  Calendar,
  MapPin,
  Server,
  TrendingUp,
  TrendingDown,
  X,
  Eye,
  Info,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import type {
  AdminOverviewResponse,
  AdminSectionId,
  DateRangeFilter,
  LiveEmergencyCase,
  RecentActivityItem,
} from "@/lib/admin-types";
import { AdminEmptyState, AdminLoadingSkeleton, StatusPill } from "./AdminUi";

interface AdminOverviewViewProps {
  overview: AdminOverviewResponse | null;
  loading: boolean;
  error?: string | null;
  datePreset: DateRangeFilter;
  customStart: string;
  customEnd: string;
  onDatePresetChange: (preset: DateRangeFilter) => void;
  onCustomRangeChange: (start: string, end: string) => void;
  onRefresh: () => void;
  onNavigate: (section: AdminSectionId) => void;
}

export const AdminOverviewView: React.FC<AdminOverviewViewProps> = ({
  overview,
  loading,
  error,
  datePreset,
  customStart,
  customEnd,
  onDatePresetChange,
  onCustomRangeChange,
  onRefresh,
  onNavigate,
}) => {
  const [analyticsTab, setAnalyticsTab] = useState<
    "emergency" | "incidents" | "reports" | "community"
  >("emergency");
  const [activityFilter, setActivityFilter] = useState<
    "ALL" | "AUDIT" | "USER" | "REPORT" | "INCIDENT" | "SOS" | "ML" | "SECURITY"
  >("ALL");
  const [selectedSosCase, setSelectedSosCase] = useState<LiveEmergencyCase | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<RecentActivityItem | null>(null);

  if (loading && !overview) {
    return <AdminLoadingSkeleton rows={6} />;
  }

  if (error && !overview) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-3">
        <AlertTriangle className="h-8 w-8 text-rose-700 mx-auto" />
        <h3 className="font-bold text-sm text-[#302139]">
          Failed to Load Administrative Telemetry
        </h3>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">{error}</p>
        <button
          type="button"
          onClick={onRefresh}
          className="px-4 py-2 rounded-xl bg-[#6D2E5B] text-white text-xs font-bold cursor-pointer"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  if (!overview) return null;

  const m = overview.metrics;
  const tc = m.trendsComparison;

  const renderTrendBadge = (
    delta: { current: number; previous: number; deltaPercent: number | null } | undefined,
  ) => {
    if (!delta || delta.deltaPercent === null) return null;
    const isPositive = delta.deltaPercent >= 0;
    return (
      <span
        className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
          isPositive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
        }`}
        title={`Current window: ${delta.current} vs previous window: ${delta.previous}`}
      >
        {isPositive ? (
          <TrendingUp className="h-2.5 w-2.5" />
        ) : (
          <TrendingDown className="h-2.5 w-2.5" />
        )}
        {delta.deltaPercent > 0 ? `+${delta.deltaPercent}%` : `${delta.deltaPercent}%`}
      </span>
    );
  };

  const kpiCards: {
    label: string;
    value: string | number;
    sub: string;
    icon: React.ComponentType<{ className?: string }>;
    target: AdminSectionId;
    tone?: "default" | "danger" | "warning" | "success";
    trend?: { current: number; previous: number; deltaPercent: number | null };
  }[] = [
    {
      label: "Total Registered Users",
      value: m.totalUsers.toLocaleString(),
      sub: `${m.suspendedUsers} suspended accounts`,
      icon: Users,
      target: "users",
      trend: tc?.users,
    },
    {
      label: "Verified Users",
      value: m.verifiedUsers.toLocaleString(),
      sub: `${m.totalUsers > 0 ? Math.round((m.verifiedUsers / m.totalUsers) * 100) : 0}% verified accounts`,
      icon: UserCheck,
      target: "users",
      tone: "success",
    },
    {
      label: "Active Emergency SOS",
      value: m.activeSosAlerts,
      sub: "Live active or escalated distress",
      icon: Siren,
      target: "emergency",
      tone: m.activeSosAlerts > 0 ? "danger" : "default",
    },
    {
      label: "Total Emergency Requests",
      value: m.totalSosAlerts.toLocaleString(),
      sub: "Historical SOS alert records",
      icon: PhoneCall,
      target: "emergency",
      trend: tc?.sos,
    },
    {
      label: "Citizen Reports Received",
      value: m.citizenReportsReceived.toLocaleString(),
      sub: "Community safety submissions",
      icon: AlertTriangle,
      target: "citizen-reports",
      trend: tc?.citizenReports,
    },
    {
      label: "Reports Awaiting Verification",
      value: m.reportsAwaitingVerification,
      sub: "Pending or under moderator review",
      icon: Clock,
      target: "citizen-reports",
      tone: m.reportsAwaitingVerification > 0 ? "warning" : "default",
    },
    {
      label: "News Incidents",
      value: m.totalNewsIncidents.toLocaleString(),
      sub: "Ingested safety news records",
      icon: Newspaper,
      target: "news-incidents",
      trend: tc?.newsIncidents,
    },
    {
      label: "Incidents Awaiting Moderation",
      value: m.pendingNewsIncidents,
      sub: "Pending review & geocoding",
      icon: FileSearch,
      target: "news-incidents",
      tone: m.pendingNewsIncidents > 0 ? "warning" : "default",
    },
    {
      label: "Active Journey Guardian",
      value: m.activeJourneySessions,
      sub: "Live monitored commute sessions",
      icon: Navigation,
      target: "emergency",
    },
    {
      label: "Registered Community Members",
      value: m.registeredCommunityMembers.toLocaleString(),
      sub: `${m.pendingCommunityApplications} pending applications`,
      icon: MessageSquareHeart,
      target: "community",
      trend: tc?.communityMembers,
    },
    {
      label: "Active Administrators",
      value: m.activeAdministrators,
      sub: "Authorized console accounts",
      icon: ShieldCheck,
      target: "security",
    },
    {
      label: "Overall System Status",
      value: m.systemStatus === "OPERATIONAL" ? "Operational" : "Degraded",
      sub: m.databaseConnected ? "PostgreSQL connected" : "Database check required",
      icon: Activity,
      target: "config",
      tone: m.systemStatus === "OPERATIONAL" ? "success" : "danger",
    },
  ];

  const filteredActivity = overview.recentActivity.filter((item) =>
    activityFilter === "ALL" ? true : item.kind === activityFilter,
  );

  return (
    <div className="space-y-6">
      {/* Date Filter Bar */}
      <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-[#302139] inline-flex items-center gap-1.5 mr-1">
            <Calendar className="h-3.5 w-3.5 text-[#6D2E5B]" /> Timeframe:
          </span>
          {(
            [
              { id: "24h", label: "24 Hours" },
              { id: "7d", label: "7 Days" },
              { id: "30d", label: "30 Days" },
              { id: "custom", label: "Custom Range" },
            ] as { id: DateRangeFilter; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onDatePresetChange(item.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                datePreset === item.id
                  ? "bg-[#6D2E5B] text-white"
                  : "bg-[#FFF9F6] text-[#302139] border border-[#6D2E5B]/15 hover:border-[#6D2E5B]/40"
              }`}
            >
              {item.label}
            </button>
          ))}

          {datePreset === "custom" && (
            <div className="flex items-center gap-2 flex-wrap ml-1">
              <input
                type="date"
                value={customStart}
                onChange={(e) => onCustomRangeChange(e.target.value, customEnd)}
                className="px-2.5 py-1 rounded-xl border border-gray-200 text-xs bg-white"
                aria-label="Start date"
              />
              <span className="text-xs text-muted-foreground">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => onCustomRangeChange(customStart, e.target.value)}
                className="px-2.5 py-1 rounded-xl border border-gray-200 text-xs bg-white"
                aria-label="End date"
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <StatusPill label="Live PostgreSQL Telemetry" tone="plum" />
          <button
            type="button"
            onClick={onRefresh}
            className="px-3 py-1.5 rounded-xl border border-[#6D2E5B]/20 bg-white hover:bg-[#FFF9F6] text-[#6D2E5B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* 12 Institutional KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          const valueColor =
            card.tone === "danger"
              ? "text-rose-700"
              : card.tone === "warning"
                ? "text-amber-700"
                : card.tone === "success"
                  ? "text-emerald-700"
                  : "text-[#302139]";
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="text-left bg-white rounded-2xl border border-[#6D2E5B]/10 p-5 shadow-xs hover:border-[#6D2E5B]/35 hover:shadow-sm transition group cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  {card.label}
                </span>
                <div className="h-8 w-8 rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/15 text-[#6D2E5B] flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div
                className={`text-2xl font-black mt-2 flex items-center gap-2 flex-wrap ${valueColor}`}
              >
                <span>{card.value}</span>
                {renderTrendBadge(card.trend)}
                <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 text-[#6D2E5B] transition ml-auto" />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1">{card.sub}</p>
            </button>
          );
        })}
      </div>

      {/* LIVE EMERGENCY OPERATIONS PANEL */}
      <section className="bg-white rounded-2xl border border-[#6D2E5B]/15 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Siren className="h-5 w-5 text-rose-700" />
              <h2 className="font-serif font-bold text-base text-[#302139]">
                Live Emergency Operations Panel
              </h2>
              <StatusPill
                label={`${overview.liveEmergencyCases.length} Active`}
                tone={overview.liveEmergencyCases.length > 0 ? "danger" : "success"}
              />
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Active & escalated SOS alerts. Delivery status reflects verified provider state only.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("emergency")}
            className="px-3.5 py-1.5 rounded-xl bg-[#6D2E5B] text-white text-xs font-bold hover:bg-[#582449] inline-flex items-center gap-1.5 cursor-pointer"
          >
            Open Emergency Console <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {overview.liveEmergencyCases.length === 0 ? (
          <div className="rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/10 p-6 text-center text-xs text-muted-foreground">
            No active or escalated emergency SOS alerts at this time.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {overview.liveEmergencyCases.map((c) => (
              <div
                key={c.id}
                onClick={() => setSelectedSosCase(c)}
                className="rounded-xl border border-rose-200/70 bg-[#FFF9F6]/70 p-4 hover:border-[#6D2E5B] transition cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <StatusPill label={c.status} tone="danger" />
                    <StatusPill label={c.responseStatus} tone="plum" />
                    {c.escalationTier > 1 && (
                      <StatusPill label={`Escalation T${c.escalationTier}`} tone="warning" />
                    )}
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    #{c.id.slice(0, 8)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-xs text-[#302139]">
                      {c.user.fullName}{" "}
                      <span className="font-normal text-muted-foreground">
                        ({c.user.phone || c.user.email || "No phone"})
                      </span>
                    </div>
                    <div className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3 w-3 text-[#6D2E5B] shrink-0" />
                      <span className="truncate">
                        {c.locationAddress || "Location unavailable"}
                        {c.latitude != null && c.longitude != null
                          ? ` (${c.latitude.toFixed(4)}, ${c.longitude.toFixed(4)})`
                          : ""}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#6D2E5B]/10 flex items-center justify-between text-[10px] text-muted-foreground flex-wrap gap-1">
                  <span>Operator: {c.assignedOperatorName || "Unassigned"}</span>
                  <span>Delivery: {c.deliveryStatus}</span>
                  <span>{new Date(c.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ADVANCED OPERATIONAL ANALYTICS */}
      <section className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
          <div>
            <h2 className="font-serif font-bold text-base text-[#302139]">
              Operational Analytics & Intelligence
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Interactive telemetry across Emergency SOS, Incidents, Citizen Reports, and Her
              Community
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "emergency", label: "A. Emergency Activity" },
              { id: "incidents", label: "B. Incident Intelligence" },
              { id: "reports", label: "C. Citizen Reports" },
              { id: "community", label: "D. Community Analytics" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAnalyticsTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  analyticsTab === tab.id
                    ? "bg-[#6D2E5B] text-white"
                    : "bg-[#FFF9F6] text-[#302139] border border-[#6D2E5B]/15"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* A. Emergency Activity */}
        {analyticsTab === "emergency" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 h-72">
              <h3 className="text-xs font-bold text-[#302139] mb-2">
                SOS Activity & User Volume Over Time
              </h3>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={overview.trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0e6ec" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#6b5a65" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#6b5a65" }} />
                  <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "12px" }} />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  <Area
                    type="monotone"
                    dataKey="sos"
                    name="SOS Alerts"
                    stroke="#be123c"
                    fill="#be123c"
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="users"
                    name="User Registrations"
                    stroke="#6D2E5B"
                    fill="#6D2E5B"
                    fillOpacity={0.12}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4 text-xs">
              <div className="rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/10 p-4 space-y-2">
                <div className="font-bold text-[#302139]">Active vs Resolved Requests</div>
                <div className="grid grid-cols-2 gap-2">
                  <div>Active: {overview.sosActiveVsResolved.active}</div>
                  <div>Escalated: {overview.sosActiveVsResolved.escalated}</div>
                  <div>Resolved: {overview.sosActiveVsResolved.resolved}</div>
                  <div>Cancelled: {overview.sosActiveVsResolved.cancelled}</div>
                </div>
              </div>
              <div className="rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/10 p-4 space-y-1.5">
                <div className="font-bold text-[#302139]">Notification Delivery Outcomes</div>
                {overview.sosDeliveryBreakdown.length === 0 ? (
                  <p className="text-muted-foreground">No SOS delivery logs.</p>
                ) : (
                  overview.sosDeliveryBreakdown.map((d) => (
                    <div key={d.status} className="flex justify-between">
                      <span>{d.status}</span>
                      <strong>{d.count}</strong>
                    </div>
                  ))
                )}
              </div>
              <div className="rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/10 p-4 space-y-1.5">
                <div className="font-bold text-[#302139]">Emergency Categories (Trigger)</div>
                {overview.sosTriggerBreakdown.length === 0 ? (
                  <p className="text-muted-foreground">No SOS triggers recorded.</p>
                ) : (
                  overview.sosTriggerBreakdown.map((t) => (
                    <div key={t.triggerType} className="flex justify-between">
                      <span>{t.triggerType}</span>
                      <strong>{t.count}</strong>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* B. Incident Intelligence */}
        {analyticsTab === "incidents" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="h-72">
              <h3 className="text-xs font-bold text-[#302139] mb-2">Incidents by Category</h3>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={overview.incidentCategories}
                  layout="vertical"
                  margin={{ left: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0e6ec" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={110}
                    tick={{ fontSize: 10, fill: "#302139" }}
                  />
                  <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "12px" }} />
                  <Bar dataKey="count" name="Incidents" fill="#6D2E5B" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="h-72">
              <h3 className="text-xs font-bold text-[#302139] mb-2">
                Incident Distribution Over Time
              </h3>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={overview.trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0e6ec" />
                  <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                  <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "12px" }} />
                  <Area
                    type="monotone"
                    dataKey="incidents"
                    name="News Incidents"
                    stroke="#6D2E5B"
                    fill="#6D2E5B"
                    fillOpacity={0.16}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4 text-xs">
              <div className="rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/10 p-4 space-y-1.5">
                <div className="font-bold text-[#302139]">Verification Status Breakdown</div>
                {overview.incidentVerificationBreakdown.map((v) => (
                  <div key={v.status} className="flex justify-between">
                    <span>{v.status}</span>
                    <strong>{v.count}</strong>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/10 p-4 space-y-1.5">
                <div className="font-bold text-[#302139]">Top Geographic Cities</div>
                {overview.geoDistribution.length === 0 ? (
                  <p className="text-muted-foreground">No geocoded cities yet.</p>
                ) : (
                  overview.geoDistribution.map((g) => (
                    <div key={g.location} className="flex justify-between">
                      <span>{g.location}</span>
                      <strong>{g.count}</strong>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* C. Citizen Reports */}
        {analyticsTab === "reports" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 h-72">
              <h3 className="text-xs font-bold text-[#302139] mb-2">
                Citizen Reports Submitted Over Time
              </h3>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={overview.trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0e6ec" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "12px" }} />
                  <Area
                    type="monotone"
                    dataKey="reports"
                    name="Citizen Reports"
                    stroke="#C97A72"
                    fill="#C97A72"
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4 text-xs">
              <div className="rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/10 p-4 space-y-2">
                <div className="font-bold text-[#302139]">Report Lifecycle Breakdown</div>
                {overview.reportStatusBreakdown.length === 0 ? (
                  <p className="text-muted-foreground">No citizen reports recorded.</p>
                ) : (
                  overview.reportStatusBreakdown.map((r) => (
                    <div key={r.status} className="flex justify-between">
                      <span>{r.status}</span>
                      <strong>{r.count}</strong>
                    </div>
                  ))
                )}
              </div>
              <div className="rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/10 p-4">
                <div className="font-bold text-[#302139]">Average Review Time</div>
                <p className="text-xl font-black text-[#6D2E5B] mt-1">
                  {overview.avgCitizenReportReviewMins !== null
                    ? `${overview.avgCitizenReportReviewMins} mins`
                    : "Unavailable"}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Computed from resolved report timestamps when available.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* D. Community Analytics */}
        {analyticsTab === "community" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 h-72">
              <h3 className="text-xs font-bold text-[#302139] mb-2">
                Community Post Activity Over Time
              </h3>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={overview.trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0e6ec" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "12px" }} />
                  <Area
                    type="monotone"
                    dataKey="communityPosts"
                    name="Community Posts"
                    stroke="#0f766e"
                    fill="#0f766e"
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-3 h-fit text-xs">
              <div className="rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/10 p-4">
                <span className="text-[10px] uppercase font-bold text-muted-foreground">
                  Registrations (Window)
                </span>
                <p className="text-xl font-black text-[#302139] mt-1">
                  {overview.communityAnalytics.registrationsInWindow}
                </p>
              </div>
              <div className="rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/10 p-4">
                <span className="text-[10px] uppercase font-bold text-muted-foreground">
                  New Posts (Window)
                </span>
                <p className="text-xl font-black text-[#6D2E5B] mt-1">
                  {overview.communityAnalytics.newPostsInWindow}
                </p>
              </div>
              <div className="rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/10 p-4">
                <span className="text-[10px] uppercase font-bold text-muted-foreground">
                  Reported Content
                </span>
                <p className="text-xl font-black text-rose-700 mt-1">
                  {overview.communityAnalytics.reportedContentPending} pending
                </p>
                <span className="text-[10px] text-muted-foreground">
                  {overview.communityAnalytics.totalReportedContent} total
                </span>
              </div>
              <div className="rounded-xl bg-[#FFF9F6] border border-[#6D2E5B]/10 p-4">
                <span className="text-[10px] uppercase font-bold text-muted-foreground">
                  Moderation Actions
                </span>
                <p className="text-xl font-black text-emerald-700 mt-1">
                  {overview.communityAnalytics.moderationActionsInWindow}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* BOTTOM ROW: SYSTEM HEALTH (8 SERVICES) + RECENT ADMINISTRATIVE ACTIVITY */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* System Health Widget */}
        <div className="bg-white rounded-2xl border border-[#6D2E5B]/10 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif font-bold text-base text-[#302139] flex items-center gap-2">
              <Server className="h-4 w-4 text-[#6D2E5B]" /> System Health Monitor
            </h2>
            <StatusPill label="8 Services" tone="plum" />
          </div>
          <p className="text-[11px] text-muted-foreground">
            Live probe status. Unconfigured optional integrations are reported as Unavailable.
          </p>

          <div className="space-y-2">
            {overview.serviceHealth.map((svc) => (
              <div
                key={svc.id}
                className="rounded-xl border border-gray-100 bg-[#FFF9F6]/60 p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#302139]">{svc.name}</span>
                  <StatusPill
                    label={svc.availability}
                    tone={
                      svc.availability === "HEALTHY"
                        ? "success"
                        : svc.availability === "DEGRADED"
                          ? "warning"
                          : "danger"
                    }
                  />
                </div>
                <div className="text-[11px] text-muted-foreground">{svc.detail}</div>
                {svc.error && (
                  <div className="text-[10px] text-rose-700 font-medium">Error: {svc.error}</div>
                )}
                <div className="text-[10px] text-gray-500 flex justify-between pt-0.5">
                  <span>Checked: {new Date(svc.lastCheckedAt).toLocaleTimeString()}</span>
                  {svc.lastSuccessAt && (
                    <span>Last OK: {new Date(svc.lastSuccessAt).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Administrative Activity with Filters & Inspection */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-[#6D2E5B]/10 p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif font-bold text-base text-[#302139]">
                Recent Administrative & Operational Activity
              </h2>
              <p className="text-[11px] text-muted-foreground">
                Filterable live stream across logins, permissions, reports, SOS, ML, and security
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("audit")}
              className="text-xs font-bold text-[#6D2E5B] hover:underline cursor-pointer"
            >
              Full Audit Ledger →
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "AUDIT", "USER", "REPORT", "INCIDENT", "SOS", "ML", "SECURITY"] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActivityFilter(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition ${
                    activityFilter === cat
                      ? "bg-[#6D2E5B] text-white"
                      : "bg-[#FFF9F6] border border-[#6D2E5B]/15 text-[#302139]"
                  }`}
                >
                  {cat}
                </button>
              ),
            )}
          </div>

          {filteredActivity.length === 0 ? (
            <AdminEmptyState
              title="No Activity Under Filter"
              description="No recent database activity matches the selected category."
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredActivity.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedActivity(item)}
                  className="py-3 flex items-start justify-between gap-3 text-xs hover:bg-[#FFF9F6]/60 px-2 rounded-xl cursor-pointer transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <StatusPill
                        label={item.kind}
                        tone={
                          item.kind === "SOS"
                            ? "danger"
                            : item.kind === "SECURITY"
                              ? "warning"
                              : item.kind === "AUDIT"
                                ? "plum"
                                : "info"
                        }
                      />
                      <span className="font-bold text-[#302139] truncate">{item.title}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1 truncate">
                      {item.subtitle}
                    </p>
                  </div>
                  <div className="text-right shrink-0 flex items-center gap-2">
                    <div>
                      <span className="text-[10px] font-semibold text-gray-500 block">
                        {new Date(item.timestamp).toLocaleString()}
                      </span>
                      <span className="text-[9px] uppercase tracking-wider text-emerald-700 font-bold">
                        {item.dataOrigin}
                      </span>
                    </div>
                    <Eye className="h-3.5 w-3.5 text-[#6D2E5B]/60" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Live Emergency Case Inspection Drawer */}
      {selectedSosCase && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex justify-end"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full max-w-lg h-full overflow-y-auto p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-mono text-muted-foreground">
                  {selectedSosCase.id}
                </span>
                <h3 className="font-serif font-bold text-lg text-[#302139]">
                  Emergency Case Timeline
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSosCase(null)}
                className="p-2 rounded-xl hover:bg-gray-100 cursor-pointer"
                aria-label="Close emergency drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="bg-[#FFF9F6] rounded-xl p-4 border border-[#6D2E5B]/15 space-y-1.5">
              <div className="flex items-center gap-2">
                <StatusPill label={selectedSosCase.status} tone="danger" />
                <StatusPill label={selectedSosCase.responseStatus} tone="plum" />
              </div>
              <div>
                <strong>User:</strong> {selectedSosCase.user.fullName} (
                {selectedSosCase.user.phone || selectedSosCase.user.email || "No contact"})
              </div>
              <div>
                <strong>Emergency Contact:</strong>{" "}
                {selectedSosCase.user.emergencyContactName || "Not set"}{" "}
                {selectedSosCase.user.emergencyContactNumber
                  ? `(${selectedSosCase.user.emergencyContactNumber})`
                  : ""}
              </div>
              <div>
                <strong>Location:</strong> {selectedSosCase.locationAddress || "Unavailable"}
              </div>
              {selectedSosCase.latitude != null && selectedSosCase.longitude != null && (
                <div className="font-mono text-[#6D2E5B]">
                  GPS: {selectedSosCase.latitude.toFixed(5)}, {selectedSosCase.longitude.toFixed(5)}
                </div>
              )}
              <div>
                <strong>Assigned Operator:</strong>{" "}
                {selectedSosCase.assignedOperatorName || "Unassigned"}
              </div>
              <div>
                <strong>Notification Delivery:</strong> {selectedSosCase.deliveryStatus}
              </div>
            </div>

            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2 text-[11px] text-amber-900">
              <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span>
                External SMS/push delivery confirmation requires an active provider integration.
              </span>
            </div>

            <div>
              <h4 className="font-bold text-[#302139] mb-2">Operator & Escalation Timeline</h4>
              {selectedSosCase.operatorNotes.length === 0 &&
              selectedSosCase.escalationHistory.length === 0 ? (
                <p className="text-muted-foreground">No operator actions logged yet.</p>
              ) : (
                <div className="space-y-2">
                  {selectedSosCase.operatorNotes.map((n: any, i: number) => (
                    <div key={i} className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                      <div className="font-bold">
                        {n.operatorName || "Operator"} • {n.action}
                      </div>
                      <div className="mt-0.5">{n.note}</div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">
                        {new Date(n.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))}
                  {selectedSosCase.escalationHistory.map((e: any, i: number) => (
                    <div
                      key={`esc-${i}`}
                      className="p-2.5 rounded-xl bg-amber-50 border border-amber-100"
                    >
                      <div className="font-bold">Escalation Tier {e.tier}</div>
                      <div>{e.reason}</div>
                      <div className="text-[10px] text-muted-foreground">
                        {new Date(e.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedSosCase(null);
                  onNavigate("emergency");
                }}
                className="px-4 py-2 rounded-xl bg-[#6D2E5B] text-white font-bold cursor-pointer"
              >
                Manage in Emergency Console
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Activity Inspection Modal */}
      {selectedActivity && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setSelectedActivity(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#6D2E5B]/15 max-w-lg w-full p-6 space-y-3 text-xs shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-serif font-bold text-base text-[#302139]">
                Activity Event Details
              </h3>
              <StatusPill label={selectedActivity.kind} tone="plum" />
            </div>
            <div>
              <strong>Title:</strong> {selectedActivity.title}
            </div>
            <div>
              <strong>Actor:</strong> {selectedActivity.actor || "System"}
            </div>
            <div>
              <strong>Resource:</strong> {selectedActivity.targetResource || "N/A"}
            </div>
            <div>
              <strong>Timestamp:</strong> {new Date(selectedActivity.timestamp).toLocaleString()}
            </div>
            {selectedActivity.details && (
              <div>
                <strong>Payload:</strong>
                <pre className="mt-1 p-3 rounded-xl bg-[#FFF9F6] border border-gray-200 overflow-x-auto text-[11px]">
                  {JSON.stringify(selectedActivity.details, null, 2)}
                </pre>
              </div>
            )}
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedActivity(null)}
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
