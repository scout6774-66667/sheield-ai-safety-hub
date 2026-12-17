import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { getCurrentAdminUser, logoutAdmin, getAdminOverview } from "@/lib/admin.server";
import { isAdminPortalRole } from "@/lib/admin-rbac";
import type {
  AdminOverviewResponse,
  AdminSectionId,
  AdminSessionUser,
  DateRangeFilter,
} from "@/lib/admin-types";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminOverviewView } from "@/components/admin/AdminOverviewView";
import { AdminUsersView } from "@/components/admin/AdminUsersView";
import { AdminEmergencyView } from "@/components/admin/AdminEmergencyView";
import { NewsIncidentReviewPanel } from "@/components/admin/NewsIncidentReviewPanel";
import { AdminCitizenReportsView } from "@/components/admin/AdminCitizenReportsView";
import { AdminCommunityView } from "@/components/admin/AdminCommunityView";
import { AdminDatasetsMlView } from "@/components/admin/AdminDatasetsMlView";
import { AdminAnalyticsView } from "@/components/admin/AdminAnalyticsView";
import { AdminConfigView } from "@/components/admin/AdminConfigView";
import { AdminSecurityView } from "@/components/admin/AdminSecurityView";
import { AdminAuditLogsView } from "@/components/admin/AdminAuditLogsView";

export const Route = createFileRoute("/admin/")({
  beforeLoad: async () => {
    const adminAuth = await getCurrentAdminUser();
    if (!adminAuth?.user || !isAdminPortalRole(adminAuth.user.role)) {
      throw redirect({
        to: "/admin/login",
        search: {
          returnTo: "/admin",
        },
      });
    }
    return { user: adminAuth.user as AdminSessionUser };
  },
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  const navigate = useNavigate();
  const { user: adminUser } = Route.useRouteContext();

  const [activeSection, setActiveSection] = useState<AdminSectionId>("overview");
  const [globalSearch, setGlobalSearch] = useState("");

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [datePreset, setDatePreset] = useState<DateRangeFilter>("7d");
  const [customStart, setCustomStart] = useState(() =>
    new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10),
  );
  const [customEnd, setCustomEnd] = useState(() => new Date().toISOString().slice(0, 10));

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true);
    setOverviewError(null);
    try {
      const data = await getAdminOverview({
        data: {
          preset: datePreset,
          startDate: datePreset === "custom" ? customStart : undefined,
          endDate: datePreset === "custom" ? customEnd : undefined,
        },
      });
      setOverview(data as AdminOverviewResponse);
    } catch (err: any) {
      const msg = err.message || "Failed to load administrative overview.";
      setOverviewError(msg);
      toast.error(msg);
    } finally {
      setOverviewLoading(false);
    }
  }, [datePreset, customStart, customEnd]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleAdminLogout = async () => {
    try {
      await logoutAdmin();
      toast.success("Administrator session closed.");
      navigate({ to: "/admin/login" });
    } catch {
      toast.error("Failed to sign out of admin portal.");
    }
  };

  const notifications = useMemo(() => {
    if (!overview?.metrics) return [];
    const m = overview.metrics;
    const items: {
      id: string;
      label: string;
      count: number;
      targetSection: AdminSectionId;
      tone: "danger" | "warning" | "info";
    }[] = [];

    if (m.activeSosAlerts > 0) {
      items.push({
        id: "sos",
        label: "Active Emergency SOS Alerts",
        count: m.activeSosAlerts,
        targetSection: "emergency",
        tone: "danger",
      });
    }
    if (m.reportsAwaitingVerification > 0) {
      items.push({
        id: "reports",
        label: "Citizen Reports Awaiting Review",
        count: m.reportsAwaitingVerification,
        targetSection: "citizen-reports",
        tone: "warning",
      });
    }
    if (m.pendingNewsIncidents > 0) {
      items.push({
        id: "news",
        label: "News Incidents Pending Moderation",
        count: m.pendingNewsIncidents,
        targetSection: "news-incidents",
        tone: "info",
      });
    }
    if (m.pendingCommunityApplications > 0) {
      items.push({
        id: "community",
        label: "Community Membership Applications",
        count: m.pendingCommunityApplications,
        targetSection: "community",
        tone: "info",
      });
    }
    return items;
  }, [overview]);

  return (
    <AdminShell
      adminUser={adminUser}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      onLogout={handleAdminLogout}
      globalSearch={globalSearch}
      onGlobalSearchChange={setGlobalSearch}
      notifications={notifications}
    >
      {activeSection === "overview" && (
        <AdminOverviewView
          overview={overview}
          loading={overviewLoading}
          error={overviewError}
          datePreset={datePreset}
          customStart={customStart}
          customEnd={customEnd}
          onDatePresetChange={setDatePreset}
          onCustomRangeChange={(s, e) => {
            setCustomStart(s);
            setCustomEnd(e);
          }}
          onRefresh={loadOverview}
          onNavigate={setActiveSection}
        />
      )}

      {activeSection === "users" && (
        <AdminUsersView currentAdmin={adminUser} globalSearch={globalSearch} />
      )}

      {activeSection === "emergency" && (
        <AdminEmergencyView currentAdmin={adminUser} globalSearch={globalSearch} />
      )}

      {activeSection === "news-incidents" && <NewsIncidentReviewPanel />}

      {activeSection === "citizen-reports" && (
        <AdminCitizenReportsView currentAdmin={adminUser} globalSearch={globalSearch} />
      )}

      {activeSection === "community" && (
        <AdminCommunityView currentAdmin={adminUser} globalSearch={globalSearch} />
      )}

      {activeSection === "ml" && <AdminDatasetsMlView currentAdmin={adminUser} />}

      {activeSection === "analytics" && <AdminAnalyticsView />}

      {activeSection === "config" && <AdminConfigView currentAdmin={adminUser} />}

      {activeSection === "security" && <AdminSecurityView currentAdmin={adminUser} />}

      {activeSection === "audit" && <AdminAuditLogsView globalSearch={globalSearch} />}
    </AdminShell>
  );
}
