export type AdminSectionId =
  | "overview"
  | "users"
  | "emergency"
  | "news-incidents"
  | "citizen-reports"
  | "community"
  | "ml"
  | "analytics"
  | "config"
  | "security"
  | "audit";

export type DateRangeFilter = "24h" | "7d" | "30d" | "custom";

export interface AdminSessionUser {
  id: string;
  fullName: string;
  email: string | null;
  role: string;
  membership?: string;
  customPermissions?: string[];
}

export interface KpiTrendDelta {
  current: number;
  previous: number;
  deltaPercent: number | null;
}

export interface OverviewMetrics {
  totalUsers: number;
  verifiedUsers: number;
  suspendedUsers: number;
  activeSosAlerts: number;
  totalSosAlerts: number;
  citizenReportsReceived: number;
  reportsAwaitingVerification: number;
  totalNewsIncidents: number;
  pendingNewsIncidents: number;
  activeJourneySessions: number;
  registeredCommunityMembers: number;
  pendingCommunityApplications: number;
  activeAdministrators: number;
  systemStatus: "OPERATIONAL" | "DEGRADED";
  databaseConnected: boolean;
  trendsComparison: {
    users: KpiTrendDelta;
    sos: KpiTrendDelta;
    citizenReports: KpiTrendDelta;
    newsIncidents: KpiTrendDelta;
    communityMembers: KpiTrendDelta;
  };
}

export interface TimeSeriesPoint {
  date: string;
  label: string;
  users: number;
  sos: number;
  reports: number;
  incidents: number;
  communityPosts: number;
}

export interface CategoryDistributionItem {
  category: string;
  count: number;
}

export interface ServiceHealthItem {
  id: string;
  name: string;
  availability: "HEALTHY" | "DEGRADED" | "UNAVAILABLE";
  lastCheckedAt: string;
  lastSuccessAt: string | null;
  detail: string;
  error: string | null;
}

export interface LiveEmergencyCase {
  id: string;
  status: string;
  responseStatus: string;
  triggerType: string;
  latitude: number | null;
  longitude: number | null;
  locationAddress: string | null;
  deliveryStatus: string;
  escalationTier: number;
  createdAt: string;
  user: {
    id: string;
    fullName: string;
    email: string | null;
    phone: string | null;
    emergencyContactName: string | null;
    emergencyContactNumber: string | null;
  };
  assignedOperatorName: string | null;
  operatorNotes: any[];
  escalationHistory: any[];
  contactsNotified: any[];
}

export interface RecentActivityItem {
  id: string;
  kind: "AUDIT" | "USER" | "REPORT" | "SOS" | "INCIDENT" | "ML" | "SECURITY";
  title: string;
  subtitle: string;
  actor: string | null;
  targetResource: string | null;
  timestamp: string;
  severity?: string;
  dataOrigin: "LIVE_DB" | "HISTORICAL";
  details?: any;
}

export interface AdminOverviewResponse {
  metrics: OverviewMetrics;
  trends: TimeSeriesPoint[];
  incidentCategories: CategoryDistributionItem[];
  incidentVerificationBreakdown: { status: string; count: number }[];
  reportStatusBreakdown: { status: string; count: number }[];
  avgCitizenReportReviewMins: number | null;
  sosDeliveryBreakdown: { status: string; count: number }[];
  sosTriggerBreakdown: { triggerType: string; count: number }[];
  sosActiveVsResolved: { active: number; resolved: number; escalated: number; cancelled: number };
  communityAnalytics: {
    registrationsInWindow: number;
    newPostsInWindow: number;
    reportedContentPending: number;
    totalReportedContent: number;
    moderationActionsInWindow: number;
  };
  geoDistribution: { location: string; count: number }[];
  liveEmergencyCases: LiveEmergencyCase[];
  serviceHealth: ServiceHealthItem[];
  recentActivity: RecentActivityItem[];
  auditLogs: any[];
  dateRange: {
    preset: DateRangeFilter;
    startDate: string;
    endDate: string;
  };
}

export type EmergencyResponseStatus =
  "CREATED" | "QUEUED" | "DISPATCHED" | "DELIVERED" | "FAILED" | "ACKNOWLEDGED" | "RESOLVED";

export interface GlobalSearchResultItem {
  id: string;
  type: "USER" | "SOS" | "REPORT" | "INCIDENT" | "POST" | "MODULE";
  title: string;
  subtitle: string;
  badge: string;
  targetSection: AdminSectionId;
}
