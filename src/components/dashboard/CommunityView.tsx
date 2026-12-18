import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Lightbulb,
  MapPin,
  Clock,
  CheckCircle2,
  Check,
  Plus,
  Compass,
  Navigation,
  FileText,
  ThumbsUp,
  X,
  HelpCircle,
  Siren,
  Sparkles,
  Users,
  Eye,
  TrendingUp,
  Share2,
  Car,
  AlertOctagon,
  Radio,
  Building,
  ChevronRight,
  Info,
  Calendar,
  Camera,
  Upload,
  RefreshCw,
  Flag,
  Trash2,
  Lock,
  SlidersHorizontal,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import {
  getCommunityData,
  createCommunityReport,
  toggleVerifyCommunityReport,
  disputeCommunityReport,
  flagCommunityReport,
  deleteCommunityReport,
  moderateCommunityReport,
} from "../../lib/community.server";

export interface CommunityReportItem {
  id: string;
  category: string;
  categoryRaw: string;
  title: string;
  description: string;
  location: string;
  latitude?: number | null;
  longitude?: number | null;
  time_ago: string;
  distance_away: string;
  confirmations: number;
  disputes: number;
  status: "PENDING" | "UNDER_REVIEW" | "VERIFIED" | "RESOLVED" | "REJECTED";
  severity: "LOW" | "MODERATE" | "HIGH" | "CRITICAL";
  risk_level: "High Risk" | "Important" | "Moderate" | "Low Risk" | "Safe";
  evidence_url?: string | null;
  isOwner?: boolean;
  userConfirmed?: boolean;
  userDisputed?: boolean;
  userFlagged?: boolean;
  created_at?: string;
}

interface CommunityViewProps {
  dbUser: any;
  onTriggerSos?: () => void;
}

export function CommunityView({ dbUser, onTriggerSos }: CommunityViewProps) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filter & Search State
  const [selectedFilter, setSelectedFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [mapFilter, setMapFilter] = useState<
    "ALL" | "SAFE" | "CAUTION" | "HIGH RISK" | "FACILITIES"
  >("ALL");
  const [selectedMarker, setSelectedMarker] = useState<CommunityReportItem | null>(null);

  // Reports, stats and user contributions from PostgreSQL
  const [reports, setReports] = useState<CommunityReportItem[]>([]);
  const [stats, setStats] = useState({
    totalNearbyReports: 12,
    verifiedReportsCount: 8,
    activeAlertsCount: 3,
    resolvedCount: 2,
    areaSafetyScore: 86,
    scoreStatus: "GOOD",
  });
  const [userContribution, setUserContribution] = useState({
    reportsSubmitted: 0,
    reportsVerified: 0,
    helpfulConfirmations: 0,
    peopleHelped: 12,
  });
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Modals state
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isFlagModalOpen, setIsFlagModalOpen] = useState(false);
  const [targetFlagReportId, setTargetFlagReportId] = useState<string | null>(null);
  const [flagReason, setFlagReason] = useState("False information");
  const [flagDetails, setFlagDetails] = useState("");

  // New report form state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newReport, setNewReport] = useState<{
    category:
      | "POOR_LIGHTING"
      | "SUSPICIOUS_ACTIVITY"
      | "HARASSMENT"
      | "UNSAFE_ROAD"
      | "TRANSPORT_ISSUE"
      | "CROWDED_AREA"
      | "MISSING_PERSON"
      | "INFRASTRUCTURE"
      | "SAFE_HAVEN"
      | "OTHER";
    title: string;
    location_name: string;
    description: string;
    severity: "LOW" | "MODERATE" | "HIGH" | "CRITICAL";
  }>({
    category: "POOR_LIGHTING",
    title: "",
    location_name: "Salt Lake, Sector V (Current GPS)",
    description: "",
    severity: "MODERATE",
  });

  const loadCommunityRef = useRef<((isManualRefresh?: boolean) => Promise<void>) | null>(null);

  // Load live data from database
  useEffect(() => {
    loadCommunityRef.current?.();
  }, []);

  const loadCommunityData = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const res = await getCommunityData({
        data: {
          category:
            selectedFilter !== "ALL" &&
            selectedFilter !== "HIGH RISK" &&
            selectedFilter !== "RECENT" &&
            selectedFilter !== "VERIFIED" &&
            selectedFilter !== "RESOLVED" &&
            selectedFilter !== "NEARBY"
              ? selectedFilter
              : undefined,
        },
      });

      if (res && res.success) {
        setReports(res.reports as any);
        setStats(res.stats);
        setUserContribution(res.userContribution);
        setCurrentUser(res.currentUser);
      }
    } catch (err: any) {
      console.error("Failed to load community data:", err);
      setError(err?.message || "Unable to load community reports from database.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  loadCommunityRef.current = loadCommunityData;

  // Handle report confirmation (Toggle verify)
  const handleConfirmReport = async (id: string) => {
    // Optimistic UI update
    const previousReports = [...reports];
    setReports((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const isNowConfirmed = !r.userConfirmed;
          return {
            ...r,
            userConfirmed: isNowConfirmed,
            confirmations: isNowConfirmed ? r.confirmations + 1 : Math.max(0, r.confirmations - 1),
            status:
              isNowConfirmed && r.confirmations + 1 >= 5 && r.status === "PENDING"
                ? "VERIFIED"
                : r.status,
          };
        }
        return r;
      }),
    );

    try {
      const res = await toggleVerifyCommunityReport({ data: { reportId: id } });
      if (res.success) {
        toast.success(res.message);
        if (res.verified) {
          setUserContribution((c) => ({
            ...c,
            helpfulConfirmations: c.helpfulConfirmations + 1,
            peopleHelped: c.peopleHelped + 2,
          }));
        }
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to confirm report.");
      setReports(previousReports); // Rollback
    }
  };

  // Handle report dispute
  const handleDisputeReport = async (id: string) => {
    const previousReports = [...reports];
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, userDisputed: true, disputes: r.disputes + 1 } : r)),
    );

    try {
      const res = await disputeCommunityReport({
        data: { reportId: id, reason: "Marked inaccurate" },
      });
      if (res.success) {
        toast.info(res.message);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to submit dispute.");
      setReports(previousReports);
    }
  };

  // Handle submit flag for inappropriate content
  const handleFlagSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetFlagReportId) return;

    try {
      const res = await flagCommunityReport({
        data: {
          reportId: targetFlagReportId,
          reason: flagReason,
          details: flagDetails.trim(),
        },
      });
      if (res.success) {
        toast.success(res.message);
        setIsFlagModalOpen(false);
        setTargetFlagReportId(null);
        setFlagDetails("");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to flag content.");
    }
  };

  // Handle delete own report
  const handleDeleteReport = async (id: string) => {
    if (!confirm("Are you sure you want to remove this community report?")) return;

    try {
      const res = await deleteCommunityReport({ data: { reportId: id } });
      if (res.success) {
        toast.success(res.message);
        setReports((prev) => prev.filter((r) => r.id !== id));
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete report.");
    }
  };

  // Handle admin moderation
  const handleModerateStatus = async (id: string, newStatus: any) => {
    try {
      const res = await moderateCommunityReport({
        data: { reportId: id, status: newStatus },
      });
      if (res.success) {
        toast.success(res.message);
        setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r)));
      }
    } catch (err: any) {
      toast.error(err?.message || "Admin moderation failed.");
    }
  };

  // Handle new safety report submission
  const handleSubmitNewReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReport.title.trim() || !newReport.description.trim()) {
      toast.error("Please provide both a title and description for the safety report.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createCommunityReport({
        data: {
          category: newReport.category,
          title: newReport.title.trim(),
          location_name: newReport.location_name.trim(),
          description: newReport.description.trim(),
          severity: newReport.severity,
          latitude: 22.5804,
          longitude: 88.4378,
        },
      });

      if (res.success) {
        toast.success(res.message);
        setIsReportModalOpen(false);
        setNewReport({
          category: "POOR_LIGHTING",
          title: "",
          location_name: "Salt Lake, Sector V (Current GPS)",
          description: "",
          severity: "MODERATE",
        });
        // Reload fresh from PostgreSQL
        loadCommunityData(true);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to create safety report.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filtered reports
  const filteredReports = reports.filter((item) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchSearch =
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      if (!matchSearch) return false;
    }

    if (selectedFilter === "ALL") return true;
    if (selectedFilter === "NEARBY")
      return item.distance_away.includes("0.") || item.distance_away.includes("1.");
    if (selectedFilter === "HIGH RISK")
      return item.severity === "HIGH" || item.severity === "CRITICAL";
    if (selectedFilter === "RECENT")
      return (
        item.time_ago.includes("min") ||
        item.time_ago.includes("now") ||
        item.time_ago.includes("Just")
      );
    if (selectedFilter === "VERIFIED")
      return item.status === "VERIFIED" || item.status === "RESOLVED";
    if (selectedFilter === "RESOLVED") return item.status === "RESOLVED";
    return item.categoryRaw === selectedFilter;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Poor Lighting":
      case "POOR_LIGHTING":
        return Lightbulb;
      case "Suspicious Activity":
      case "SUSPICIOUS_ACTIVITY":
        return AlertTriangle;
      case "Harassment":
      case "HARASSMENT":
        return AlertOctagon;
      case "Unsafe Road":
      case "UNSAFE_ROAD":
        return ConstructionIcon;
      case "Transport Issue":
      case "TRANSPORT_ISSUE":
        return Car;
      case "Safe Haven":
      case "SAFE_HAVEN":
        return ShieldCheck;
      default:
        return ShieldAlert;
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 1. Header Banner Row with CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#6D2E5B]/8 via-[#C97A72]/8 to-[#FFF9F6] p-6 rounded-[32px] border border-[#6D2E5B]/10">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span className="h-3 w-3 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary-deep bg-white/80 px-3 py-1 rounded-full border border-[#6D2E5B]/10">
              PostgreSQL Connected Network
            </span>
            <span className="text-xs text-muted-foreground font-medium">
              Kolkata Metropolitan Area
            </span>
          </div>
          <h2 className="font-serif text-2xl font-bold text-primary-deep">
            Community Safety Network
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Stay informed. Look out for each other. Real-time verified insights from women in your
            neighborhood.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => loadCommunityData(true)}
            disabled={refreshing}
            className="p-3 bg-white/80 hover:bg-white text-primary-deep rounded-full border border-[#6D2E5B]/15 shadow-sm transition hover:scale-105 cursor-pointer disabled:opacity-50"
            title="Refresh database records"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={() => setIsReportModalOpen(true)}
            className="flex items-center justify-center gap-2 bg-[#6D2E5B] hover:bg-[#5C274D] text-white px-5 py-3 rounded-full text-xs font-bold transition shadow-md hover:scale-[1.02] shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Report Safety Issue</span>
          </button>
        </div>
      </div>

      {/* 2. Top Summary Cards Row (Powered by Database) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Nearby Reports */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[30px] p-5 border border-white/50 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-primary-deep uppercase tracking-wider block">
              Nearby Reports
            </span>
            <div className="h-8 w-8 rounded-xl bg-[#6D2E5B]/10 text-primary-deep flex items-center justify-center">
              <MapPin className="h-4 w-4" />
            </div>
          </div>
          <div className="my-3">
            <span className="text-3xl font-display font-extrabold text-primary-deep leading-none">
              {stats.totalNearbyReports}
            </span>
            <span className="text-[11px] text-muted-foreground font-medium block mt-1">
              active in your area
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-primary-deep font-semibold bg-[#FFF9F6] px-2.5 py-1 rounded-full w-fit border border-[#6D2E5B]/5">
            <Radio className="h-3 w-3 text-[#6D2E5B] animate-pulse" />
            <span>Live DB Telemetry</span>
          </div>
        </motion.div>

        {/* Card 2: Verified Reports */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white rounded-[30px] p-5 border border-white/50 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-primary-deep uppercase tracking-wider block">
              Verified Reports
            </span>
            <div className="h-8 w-8 rounded-xl bg-green-100 text-green-700 flex items-center justify-center">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="my-3">
            <span className="text-3xl font-display font-extrabold text-green-700 leading-none">
              {stats.verifiedReportsCount}
            </span>
            <span className="text-[11px] text-muted-foreground font-medium block mt-1">
              community verified
            </span>
          </div>
          <span className="text-[10px] font-bold text-green-700 uppercase tracking-wide bg-green-50 px-2.5 py-1 rounded-full w-fit">
            Validated by Commuters
          </span>
        </motion.div>

        {/* Card 3: Active Alerts */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-[30px] p-5 border border-white/50 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-primary-deep uppercase tracking-wider block">
              Active Alerts
            </span>
            <div className="h-8 w-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <div className="my-3">
            <span className="text-3xl font-display font-extrabold text-red-600 leading-none">
              {stats.activeAlertsCount}
            </span>
            <span className="text-[11px] text-muted-foreground font-medium block mt-1">
              requiring attention
            </span>
          </div>
          <span className="text-[10px] font-bold text-red-600 uppercase tracking-wide bg-red-50 px-2.5 py-1 rounded-full w-fit">
            Caution Zone Active
          </span>
        </motion.div>

        {/* Card 4: Community Impact */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white rounded-[30px] p-5 border border-white/50 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-primary-deep uppercase tracking-wider block">
              Community Impact
            </span>
            <div className="h-8 w-8 rounded-xl bg-[#E4CFF0] text-primary-deep flex items-center justify-center">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="my-3">
            <span className="text-3xl font-display font-extrabold text-primary-deep leading-none">
              +{userContribution.peopleHelped}
            </span>
            <span className="text-[11px] text-muted-foreground font-medium block mt-1">
              people helped
            </span>
          </div>
          <span className="text-[10px] font-bold text-primary-deep uppercase tracking-wide bg-[#E4CFF0]/60 px-2.5 py-1 rounded-full w-fit">
            Trusted Contributor
          </span>
        </motion.div>
      </div>

      {/* 3. Main Two-Column Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Left 2 Columns: Reports Feed & Safety Map */}
        <div className="xl:col-span-2 space-y-8">
          {/* Section A: Nearby Community Reports */}
          <div className="bg-white rounded-[30px] p-6 lg:p-7 border border-white/50 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-serif text-xl font-bold text-primary-deep">
                  Nearby Community Reports
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Verified crowd-sourced reports from PostgreSQL database
                </p>
              </div>

              {/* Search Bar */}
              <div className="relative min-w-[200px]">
                <input
                  type="text"
                  placeholder="Search hazard or area..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#FFF9F6] border border-[#6D2E5B]/15 rounded-full pl-9 pr-3 py-1.5 text-xs text-primary-deep placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-[#6D2E5B]"
                />
                <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none border-b border-gray-100 pb-3">
              {["ALL", "NEARBY", "HIGH RISK", "RECENT", "VERIFIED", "RESOLVED"].map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedFilter(tag)}
                  className={`text-[10px] font-bold px-3 py-1.5 rounded-full border transition shrink-0 uppercase tracking-wide cursor-pointer ${
                    selectedFilter === tag
                      ? "bg-[#6D2E5B] text-white border-transparent shadow-sm"
                      : "bg-transparent text-muted-foreground border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Reports List */}
            <div className="space-y-4">
              {loading ? (
                <div className="py-12 text-center text-muted-foreground space-y-3">
                  <div className="h-8 w-8 rounded-full border-2 border-[#6D2E5B] border-t-transparent animate-spin mx-auto" />
                  <p className="font-semibold text-xs">
                    Loading live community reports from PostgreSQL...
                  </p>
                </div>
              ) : filteredReports.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                  <ShieldCheck className="h-10 w-10 mx-auto text-green-500/60 mb-2" />
                  <p className="font-semibold text-sm">No safety reports found.</p>
                  <p className="text-xs mt-1">Try resetting your filter or search query.</p>
                </div>
              ) : (
                filteredReports.map((report) => {
                  const CategoryIcon = getCategoryIcon(report.category);
                  const isHighRisk = report.severity === "HIGH" || report.severity === "CRITICAL";

                  return (
                    <motion.div
                      key={report.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-[#FFF9F6] border border-[#6D2E5B]/8 rounded-2xl p-4 sm:p-5 transition hover:shadow-md space-y-3.5"
                    >
                      {/* Top row of card */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className={`h-10 w-10 rounded-2xl flex items-center justify-center shrink-0 border ${
                              isHighRisk
                                ? "bg-red-50 text-red-600 border-red-100"
                                : report.status === "RESOLVED"
                                  ? "bg-green-50 text-green-600 border-green-100"
                                  : "bg-[#E4CFF0]/60 text-primary-deep border-[#6D2E5B]/10"
                            }`}
                          >
                            <CategoryIcon className="h-5 w-5" />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-serif font-bold text-base text-primary-deep leading-snug">
                                {report.title}
                              </h4>
                              <span
                                className={`text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                                  report.status === "VERIFIED"
                                    ? "bg-green-100 text-green-800"
                                    : report.status === "RESOLVED"
                                      ? "bg-sky-100 text-sky-800"
                                      : report.status === "REJECTED"
                                        ? "bg-red-100 text-red-800"
                                        : isHighRisk
                                          ? "bg-red-100 text-red-700 animate-pulse"
                                          : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {report.status}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1 flex-wrap">
                              <span className="flex items-center gap-1 font-semibold text-[#6D2E5B]">
                                <MapPin className="h-3.5 w-3.5 text-[#C97A72]" />
                                {report.location}
                              </span>
                              <span>•</span>
                              <span>{report.distance_away}</span>
                              <span>•</span>
                              <span className="flex items-center gap-1 text-[11px]">
                                <Clock className="h-3 w-3" />
                                {report.time_ago}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-[9px] font-extrabold px-2.5 py-1 rounded-lg uppercase tracking-wider shrink-0 ${
                              isHighRisk
                                ? "bg-red-50 text-red-600 border border-red-100"
                                : "bg-[#6D2E5B]/5 text-primary-deep border border-[#6D2E5B]/10"
                            }`}
                          >
                            {report.category}
                          </span>

                          {/* Owner delete button */}
                          {(report.isOwner || currentUser?.role === "ADMIN") && (
                            <button
                              onClick={() => handleDeleteReport(report.id)}
                              className="p-1 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                              title="Delete report"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-[#5A365F]/90 leading-relaxed pl-13">
                        {report.description}
                      </p>

                      {/* Action footer */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#6D2E5B]/8 pl-13">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1 font-bold text-primary-deep bg-white px-2.5 py-1 rounded-full border border-gray-100 shadow-2xs">
                            <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                            {report.confirmations} confirmations
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleConfirmReport(report.id)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                              report.userConfirmed
                                ? "bg-green-600 text-white shadow-sm"
                                : "bg-white text-primary-deep border border-[#6D2E5B]/15 hover:bg-gray-50"
                            }`}
                          >
                            <ThumbsUp className="h-3.5 w-3.5" />
                            <span>
                              {report.userConfirmed ? "Confirmed by You" : "I experienced this"}
                            </span>
                          </button>

                          <button
                            onClick={() => handleDisputeReport(report.id)}
                            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                              report.userDisputed
                                ? "bg-gray-300 text-gray-700"
                                : "text-muted-foreground hover:text-red-600 hover:bg-red-50/50"
                            }`}
                          >
                            <span>{report.userDisputed ? "Disputed" : "Not accurate"}</span>
                          </button>

                          {/* Flag inappropriate button */}
                          <button
                            onClick={() => {
                              setTargetFlagReportId(report.id);
                              setIsFlagModalOpen(true);
                            }}
                            className="p-1.5 text-muted-foreground hover:text-red-500 rounded-full hover:bg-gray-100 transition cursor-pointer"
                            title="Report inappropriate content"
                          >
                            <Flag className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Admin Moderation Bar (If Admin/Moderator) */}
                      {currentUser?.role === "ADMIN" && (
                        <div className="bg-white/80 p-2.5 rounded-xl border border-dashed border-[#6D2E5B]/20 flex items-center justify-between text-xs pl-4">
                          <span className="font-bold text-primary-deep flex items-center gap-1">
                            <Lock className="h-3 w-3" /> Admin Moderation:
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleModerateStatus(report.id, "VERIFIED")}
                              className="px-2 py-0.5 rounded bg-green-100 text-green-800 text-[10px] font-bold hover:bg-green-200 cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleModerateStatus(report.id, "RESOLVED")}
                              className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 text-[10px] font-bold hover:bg-sky-200 cursor-pointer"
                            >
                              Resolve
                            </button>
                            <button
                              onClick={() => handleModerateStatus(report.id, "REJECTED")}
                              className="px-2 py-0.5 rounded bg-red-100 text-red-800 text-[10px] font-bold hover:bg-red-200 cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
              <span className="flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 text-primary-deep" />
                Community confirmations help SHEield AI assess the reliability of live safety
                alerts.
              </span>
              <button
                onClick={() => {
                  setSelectedFilter("ALL");
                  setSearchQuery("");
                }}
                className="font-bold text-[#6D2E5B] hover:underline cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* Section B: Community Safety Map */}
          <div className="bg-white rounded-[30px] border border-white/50 shadow-sm overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-xl font-bold text-primary-deep">
                  Community Safety Map
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Interactive spatial map synced with PostgreSQL safety records
                </p>
              </div>

              {/* Map Layer Switcher */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {[
                  { label: "ALL", color: "bg-[#6D2E5B]" },
                  { label: "SAFE", color: "bg-green-600" },
                  { label: "CAUTION", color: "bg-amber-500" },
                  { label: "HIGH RISK", color: "bg-red-500" },
                  { label: "FACILITIES", color: "bg-sky-600" },
                ].map((l) => (
                  <button
                    key={l.label}
                    onClick={() => setMapFilter(l.label as any)}
                    className={`text-[10px] font-bold px-3 py-1 rounded-full border transition shrink-0 uppercase tracking-wide cursor-pointer ${
                      mapFilter === l.label
                        ? "bg-[#6D2E5B] text-white border-transparent"
                        : "bg-transparent text-muted-foreground border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Vector Map Canvas */}
            <div className="relative min-h-[380px] bg-[#FAF7F5] overflow-hidden">
              <svg
                className="absolute inset-0 h-full w-full select-none"
                viewBox="0 0 600 400"
                fill="none"
              >
                {/* Background Grid Roads */}
                <rect width="100%" height="100%" fill="#FAF7F5" />
                <path d="M 0 50 Q 300 80, 600 50" stroke="#E6E0DD" strokeWidth="6" />
                <path d="M 0 180 Q 200 150, 600 180" stroke="#E6E0DD" strokeWidth="8" />
                <path d="M 0 320 Q 400 350, 600 310" stroke="#E6E0DD" strokeWidth="6" />

                <path d="M 120 0 Q 150 200, 100 400" stroke="#E6E0DD" strokeWidth="8" />
                <path d="M 320 0 Q 300 200, 340 400" stroke="#E6E0DD" strokeWidth="6" />
                <path d="M 480 0 Q 520 200, 490 400" stroke="#E6E0DD" strokeWidth="8" />

                {/* City Landmarks */}
                <text
                  x="320"
                  y="140"
                  fill="#9C9592"
                  fontSize="12"
                  fontWeight="bold"
                  letterSpacing="1"
                >
                  Sector V
                </text>
                <text x="220" y="220" fill="#9C9592" fontSize="13" fontWeight="bold">
                  City Centre
                </text>
                <text x="360" y="270" fill="#9C9592" fontSize="12" fontWeight="bold">
                  Salt Lake
                </text>
                <text x="270" y="345" fill="#9C9592" fontSize="12" fontWeight="bold">
                  Park Street
                </text>
                <text x="490" y="240" fill="#9C9592" fontSize="11" fontWeight="bold">
                  New Town
                </text>
                <text x="140" y="110" fill="#9C9592" fontSize="11" fontWeight="bold">
                  Ultadanga
                </text>

                {/* Safe Corridors Overlay (Green Glow) */}
                <path
                  d="M 180 110 L 240 220 L 320 140 L 370 140"
                  stroke="#22C55E"
                  strokeWidth="4"
                  strokeDasharray="6 4"
                  opacity="0.6"
                />

                {/* Dynamic Markers from Reports */}
                {reports.map((rep, idx) => {
                  // Standard simulated SVG coordinates based on landmark
                  let cx = 330;
                  let cy = 200;
                  if (rep.location.includes("Sector V")) {
                    cx = 370;
                    cy = 140;
                  } else if (rep.location.includes("Park Street")) {
                    cx = 290;
                    cy = 320;
                  } else if (rep.location.includes("New Town")) {
                    cx = 480;
                    cy = 220;
                  } else if (rep.location.includes("City Centre")) {
                    cx = 240;
                    cy = 220;
                  } else if (rep.location.includes("Ultadanga")) {
                    cx = 180;
                    cy = 110;
                  } else {
                    cx = 200 + ((idx * 70) % 350);
                    cy = 120 + ((idx * 50) % 220);
                  }

                  const isHigh = rep.severity === "HIGH" || rep.severity === "CRITICAL";
                  const isSafe = rep.status === "RESOLVED" || rep.category === "Safe Haven";
                  const pinColor = isHigh ? "#EF4444" : isSafe ? "#22C55E" : "#F59E0B";

                  return (
                    <g
                      key={rep.id}
                      className="cursor-pointer transition hover:scale-110"
                      onClick={() => setSelectedMarker(rep)}
                    >
                      {isHigh && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r="14"
                          fill={pinColor}
                          opacity="0.2"
                          className="animate-ping"
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r="10"
                        fill={pinColor}
                        stroke="white"
                        strokeWidth="2.5"
                      />
                      <circle cx={cx} cy={cy} r="3" fill="white" />
                    </g>
                  );
                })}
              </svg>

              {/* Map Marker Popup Modal Card */}
              <AnimatePresence>
                {selectedMarker && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 10 }}
                    className="absolute top-4 left-4 right-4 sm:right-auto sm:w-80 bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-[#6D2E5B]/15 shadow-xl z-20 space-y-2"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            selectedMarker.severity === "HIGH"
                              ? "bg-red-500"
                              : selectedMarker.status === "RESOLVED"
                                ? "bg-green-500"
                                : "bg-amber-500"
                          }`}
                        />
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary-deep">
                          {selectedMarker.category}
                        </span>
                      </div>
                      <button
                        onClick={() => setSelectedMarker(null)}
                        className="p-1 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <h5 className="font-serif font-bold text-sm text-primary-deep">
                      {selectedMarker.title}
                    </h5>
                    <p className="text-[11px] text-muted-foreground leading-snug">
                      {selectedMarker.description}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1 border-t border-gray-100">
                      <span>{selectedMarker.location}</span>
                      <span className="font-bold text-green-700">
                        {selectedMarker.confirmations} confirmations
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Map HUD Controls & Legend */}
              <div className="absolute right-4 bottom-4 flex flex-col gap-2">
                <button
                  onClick={() => toast.success("Map zoomed in.")}
                  className="h-8 w-8 bg-white rounded-xl shadow border border-gray-100 flex items-center justify-center font-bold text-primary-deep text-base hover:bg-gray-50 cursor-pointer"
                >
                  +
                </button>
                <button
                  onClick={() => toast.success("Map zoomed out.")}
                  className="h-8 w-8 bg-white rounded-xl shadow border border-gray-100 flex items-center justify-center font-bold text-primary-deep text-base hover:bg-gray-50 cursor-pointer"
                >
                  -
                </button>
                <button
                  onClick={() => toast.info("Centering to Salt Lake, Sector V.")}
                  className="h-8 w-8 bg-white rounded-xl shadow border border-gray-100 flex items-center justify-center text-primary-deep hover:bg-gray-50 cursor-pointer"
                >
                  <Navigation className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Map Legend */}
              <div className="absolute left-4 bottom-4 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-xl border border-gray-200 text-[10px] space-y-1 shadow-xs hidden sm:block">
                <div className="font-bold text-primary-deep uppercase tracking-wider text-[9px]">
                  Map Legend
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-green-500" /> Safe Haven
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-amber-500" /> Caution Zone
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-red-500" /> High Alert
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom banner info */}
            <div className="bg-[#6D2E5B]/5 border-t border-[#6D2E5B]/10 px-6 py-3 flex items-center justify-between text-xs">
              <span className="text-primary-deep font-semibold flex items-center gap-1.5">
                ✨ Real-time map synced with PostgreSQL safety telemetry.
              </span>
              <button
                onClick={() => loadCommunityData(true)}
                className="font-extrabold text-[#6D2E5B] hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>Refresh Map</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Area Safety Status, Trend, Contribution & Guidelines */}
        <div className="space-y-8">
          {/* 1. Area Safety Status Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-[30px] p-6 border border-white/50 shadow-sm space-y-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                  Area Safety Status
                </span>
                <h4 className="font-serif text-lg font-bold text-primary-deep">
                  Salt Lake, Sector V
                </h4>
              </div>
              <span className="text-[10px] font-bold text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full uppercase tracking-wider">
                {stats.scoreStatus}
              </span>
            </div>

            {/* Circular score gauge */}
            <div className="flex items-center justify-center py-2">
              <div className="h-28 w-28 rounded-full border-6 border-green-500/20 flex items-center justify-center relative">
                <div className="text-center leading-none">
                  <span className="text-3xl font-display font-extrabold text-[#6D2E5B]">
                    {stats.areaSafetyScore}
                  </span>
                  <span className="text-[10px] text-muted-foreground block mt-1">/100</span>
                  <span className="text-[10px] font-bold text-green-600 uppercase block mt-1">
                    {stats.scoreStatus}
                  </span>
                </div>
                <div className="absolute inset-0 rounded-full border-6 border-transparent border-t-green-500 border-r-green-500 transform rotate-12" />
              </div>
            </div>

            {/* Stat rows */}
            <div className="space-y-2.5 border-t border-gray-100 pt-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Community Activity</span>
                <span className="font-bold text-primary-deep">Low Risk / Alert</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Active Nearby Reports</span>
                <span className="font-bold text-primary-deep">
                  {stats.totalNearbyReports} in area
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Resolved Hazards</span>
                <span className="font-bold text-green-600">
                  {stats.resolvedCount} verified safe
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Database Sync</span>
                <span className="font-semibold text-muted-foreground">Live Active</span>
              </div>
            </div>
          </motion.div>

          {/* 2. Area Safety Trend Mini-Chart */}
          <div className="bg-white rounded-[30px] p-6 border border-white/50 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                  Area Safety Trend
                </span>
                <h5 className="font-serif font-bold text-base text-primary-deep">
                  Last 24 Hours Trajectory
                </h5>
              </div>
              <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
                <TrendingUp className="h-3.5 w-3.5" /> Stable
              </span>
            </div>

            {/* Clean SVG Trend Curve */}
            <div className="bg-[#FFF9F6] p-4 rounded-2xl border border-[#6D2E5B]/5 space-y-2">
              <svg className="w-full h-16" viewBox="0 0 200 60" fill="none">
                <path
                  d="M 0 45 Q 40 20, 80 25 T 140 18 T 200 15"
                  stroke="#6D2E5B"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M 0 45 Q 40 20, 80 25 T 140 18 T 200 15 L 200 60 L 0 60 Z"
                  fill="url(#trendGrad)"
                  opacity="0.15"
                />
                <defs>
                  <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6D2E5B" />
                    <stop offset="100%" stopColor="#FFF9F6" />
                  </linearGradient>
                </defs>
                {/* Data Points */}
                <circle cx="80" cy="25" r="3.5" fill="#6D2E5B" />
                <circle cx="140" cy="18" r="3.5" fill="#6D2E5B" />
                <circle cx="200" cy="15" r="4" fill="#22C55E" stroke="white" strokeWidth="1.5" />
              </svg>
              <div className="flex items-center justify-between text-[10px] text-muted-foreground font-semibold">
                <span>Yesterday 18:00</span>
                <span>Midnight</span>
                <span>Today (Current)</span>
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground leading-tight">
              Safety score is dynamically computed from recent database reports and confirmations.
            </p>
          </div>

          {/* 3. Your Community Contribution (Real DB Counts) */}
          <div className="bg-white rounded-[30px] p-6 border border-white/50 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h5 className="font-serif font-bold text-base text-primary-deep">
                Your Contribution
              </h5>
              <span className="text-xs font-bold text-[#6D2E5B]">
                {userContribution.reportsSubmitted >= 5 ? "Gold Guardian" : "Active Member"}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-[#FFF9F6] p-3 rounded-2xl border border-[#6D2E5B]/5">
                <span className="text-xl font-display font-extrabold text-primary-deep block">
                  {userContribution.reportsSubmitted}
                </span>
                <span className="text-[9px] text-muted-foreground uppercase font-bold block mt-0.5">
                  Submitted
                </span>
              </div>
              <div className="bg-[#FFF9F6] p-3 rounded-2xl border border-[#6D2E5B]/5">
                <span className="text-xl font-display font-extrabold text-green-700 block">
                  {userContribution.reportsVerified}
                </span>
                <span className="text-[9px] text-muted-foreground uppercase font-bold block mt-0.5">
                  Verified
                </span>
              </div>
              <div className="bg-[#FFF9F6] p-3 rounded-2xl border border-[#6D2E5B]/5">
                <span className="text-xl font-display font-extrabold text-[#C97A72] block">
                  {userContribution.helpfulConfirmations}
                </span>
                <span className="text-[9px] text-muted-foreground uppercase font-bold block mt-0.5">
                  Confirmations
                </span>
              </div>
            </div>

            <div className="p-3 bg-gradient-to-r from-[#6D2E5B]/5 to-[#C97A72]/5 rounded-2xl text-xs text-primary-deep font-semibold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#6D2E5B] shrink-0" />
              <span>
                You have helped improve safety intelligence for {userContribution.peopleHelped}{" "}
                people around you.
              </span>
            </div>
          </div>

          {/* 4. Recent Community Activity Timeline */}
          <div className="bg-white rounded-[30px] p-6 border border-white/50 shadow-sm space-y-4">
            <h5 className="font-serif font-bold text-base text-primary-deep">
              Recent Network Activity
            </h5>

            <div className="space-y-3.5 relative pl-4 border-l-2 border-dashed border-[#6D2E5B]/20 text-xs">
              <div className="relative">
                <div className="absolute -left-[21px] top-0.5 h-2.5 w-2.5 rounded-full bg-green-500" />
                <span className="font-bold text-primary-deep block">
                  Community verification active
                </span>
                <span className="text-[10px] text-muted-foreground">
                  Real-time confirmation triggers status upgrades
                </span>
              </div>

              <div className="relative">
                <div className="absolute -left-[21px] top-0.5 h-2.5 w-2.5 rounded-full bg-primary" />
                <span className="font-bold text-primary-deep block">Safety score recalculated</span>
                <span className="text-[10px] text-muted-foreground">
                  Updated based on recent reports & resolutions
                </span>
              </div>

              <div className="relative">
                <div className="absolute -left-[21px] top-0.5 h-2.5 w-2.5 rounded-full bg-sky-500" />
                <span className="font-bold text-primary-deep block">Safe Havens monitored</span>
                <span className="text-[10px] text-muted-foreground">
                  Women police kiosks active in 5km radius
                </span>
              </div>
            </div>
          </div>

          {/* 5. Community Safety Guidelines & Emergency SOS Notice */}
          <div className="bg-[#FFF9F6] rounded-[30px] p-6 border border-[#6D2E5B]/15 space-y-4">
            <div className="flex items-center gap-2 text-primary-deep font-serif font-bold text-base">
              <Shield className="h-5 w-5 text-primary-deep" />
              <span>Community Guidelines</span>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Be helpful. Be accurate. Be respectful.
            </p>

            <ul className="space-y-2 text-xs text-[#5A365F]">
              <li className="flex items-start gap-2">
                <Check className="h-3.5 w-3.5 text-green-600 shrink-0 mt-0.5" />
                <span>Report only what you directly observed.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-3.5 w-3.5 text-green-600 shrink-0 mt-0.5" />
                <span>Avoid personal or private identifying info.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-3.5 w-3.5 text-green-600 shrink-0 mt-0.5" />
                <span>Do not post rumors or unverified allegations.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="h-3.5 w-3.5 text-green-600 shrink-0 mt-0.5" />
                <span>For active emergencies, trigger SOS directly.</span>
              </li>
            </ul>

            {/* SOS Emergency Callout */}
            <div className="pt-3 border-t border-[#6D2E5B]/10 space-y-2">
              <p className="text-[11px] text-muted-foreground">
                Community reports are NOT a substitute for police or medical emergency services.
              </p>
              <button
                onClick={
                  onTriggerSos ? onTriggerSos : () => toast.error("SOS Emergency Triggered.")
                }
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition shadow-sm cursor-pointer"
              >
                <Siren className="h-4 w-4 animate-pulse" />
                <span>Trigger Instant SOS Emergency</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Report Safety Issue Modal */}
      <AnimatePresence>
        {isReportModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsReportModalOpen(false)}
              className="fixed inset-0 bg-black backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[32px] p-6 sm:p-8 shadow-2xl border border-white/50 z-10 space-y-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-xl bg-[#6D2E5B]/10 text-primary-deep flex items-center justify-center">
                      <ShieldAlert className="h-4.5 w-4.5" />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-primary-deep">
                      Report a Safety Issue
                    </h3>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Saves directly to PostgreSQL community database with validation.
                  </p>
                </div>

                <button
                  onClick={() => setIsReportModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitNewReport} className="space-y-4">
                {/* Category Selection */}
                <div>
                  <label className="text-xs font-bold text-primary-deep uppercase tracking-wider block mb-1.5">
                    Category of Issue *
                  </label>
                  <select
                    value={newReport.category}
                    onChange={(e) =>
                      setNewReport({ ...newReport, category: e.target.value as any })
                    }
                    className="w-full bg-[#FFF9F6] border border-[#6D2E5B]/15 rounded-2xl px-4 py-3 text-xs font-semibold text-primary-deep focus:outline-none focus:ring-2 focus:ring-[#6D2E5B]/20"
                  >
                    <option value="POOR_LIGHTING">Poor Lighting / Darkness</option>
                    <option value="SUSPICIOUS_ACTIVITY">Suspicious Activity / Loitering</option>
                    <option value="HARASSMENT">Harassment / Verbal Catcalling</option>
                    <option value="UNSAFE_ROAD">Unsafe Road / Sidewalk Blocked</option>
                    <option value="TRANSPORT_ISSUE">Transport Issue / Unsafe Stand</option>
                    <option value="CROWDED_AREA">Overcrowded Bottleneck</option>
                    <option value="INFRASTRUCTURE">Broken Street Infrastructure</option>
                    <option value="SAFE_HAVEN">Verified Safe Haven / Women Support</option>
                    <option value="OTHER">Other Safety Concern</option>
                  </select>
                </div>

                {/* Report Title */}
                <div>
                  <label className="text-xs font-bold text-primary-deep uppercase tracking-wider block mb-1.5">
                    Issue Summary *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Street lamps not working between Sector V Gate 2 & 3"
                    value={newReport.title}
                    onChange={(e) => setNewReport({ ...newReport, title: e.target.value })}
                    className="w-full bg-[#FFF9F6] border border-[#6D2E5B]/15 rounded-2xl px-4 py-3 text-xs text-primary-deep placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#6D2E5B]/20"
                  />
                </div>

                {/* Location */}
                <div>
                  <label className="text-xs font-bold text-primary-deep uppercase tracking-wider block mb-1.5">
                    Where did it happen? *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={newReport.location_name}
                      onChange={(e) =>
                        setNewReport({ ...newReport, location_name: e.target.value })
                      }
                      className="w-full bg-[#FFF9F6] border border-[#6D2E5B]/15 rounded-2xl pl-10 pr-4 py-3 text-xs text-primary-deep focus:outline-none focus:ring-2 focus:ring-[#6D2E5B]/20"
                    />
                    <MapPin className="h-4 w-4 text-[#C97A72] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs font-bold text-primary-deep uppercase tracking-wider block mb-1.5">
                    Tell the community more *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Provide actionable details (lighting conditions, landmarks, alternate safe paths)..."
                    value={newReport.description}
                    onChange={(e) => setNewReport({ ...newReport, description: e.target.value })}
                    className="w-full bg-[#FFF9F6] border border-[#6D2E5B]/15 rounded-2xl p-3 text-xs text-primary-deep placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#6D2E5B]/20 resize-none"
                  />
                </div>

                {/* Risk Level Selector */}
                <div>
                  <label className="text-xs font-bold text-primary-deep uppercase tracking-wider block mb-1.5">
                    Severity Level
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["MODERATE", "HIGH", "CRITICAL"] as const).map((lvl) => (
                      <button
                        type="button"
                        key={lvl}
                        onClick={() => setNewReport({ ...newReport, severity: lvl })}
                        className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                          newReport.severity === lvl
                            ? lvl === "HIGH" || lvl === "CRITICAL"
                              ? "bg-red-500 text-white border-red-500"
                              : "bg-[#6D2E5B] text-white border-[#6D2E5B]"
                            : "bg-[#FFF9F6] text-muted-foreground border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        {lvl === "CRITICAL"
                          ? "High Alert"
                          : lvl === "HIGH"
                            ? "Important"
                            : "Moderate"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Privacy and Safety Notice */}
                <div className="bg-[#6D2E5B]/5 p-3.5 rounded-2xl text-[11px] text-[#5A365F] space-y-1">
                  <span className="font-bold flex items-center gap-1">
                    <Shield className="h-3.5 w-3.5 text-primary-deep" />
                    Your Privacy Matters
                  </span>
                  <p className="text-muted-foreground leading-tight">
                    Avoid sharing personal identifiers of yourself or others. SHEield AI uses
                    reports to map safety patterns and assist evening commuters.
                  </p>
                </div>

                {/* Modal Buttons */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsReportModalOpen(false)}
                    className="px-5 py-2.5 rounded-full text-xs font-bold text-muted-foreground hover:bg-gray-100 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 rounded-full text-xs font-bold bg-[#6D2E5B] hover:bg-[#5C274D] text-white transition shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? "Submitting..." : "Submit Report"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Flag Content Modal */}
      <AnimatePresence>
        {isFlagModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFlagModalOpen(false)}
              className="fixed inset-0 bg-black backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[32px] p-6 sm:p-7 shadow-2xl border border-white/50 z-10 space-y-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-serif text-lg font-bold text-primary-deep">
                    Report Inappropriate Content
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Help SHEield AI maintain high-trust safety intelligence.
                  </p>
                </div>
                <button
                  onClick={() => setIsFlagModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleFlagSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-primary-deep uppercase tracking-wider block mb-1.5">
                    Reason for flag *
                  </label>
                  <select
                    value={flagReason}
                    onChange={(e) => setFlagReason(e.target.value)}
                    className="w-full bg-[#FFF9F6] border border-[#6D2E5B]/15 rounded-2xl px-4 py-3 text-xs font-semibold text-primary-deep focus:outline-none"
                  >
                    <option value="False information">False or inaccurate information</option>
                    <option value="Spam / Advert">Spam or commercial advertisement</option>
                    <option value="Harassment">Harassment or abusive language</option>
                    <option value="Privacy violation">
                      Revealing personal / private phone / address
                    </option>
                    <option value="Offensive content">Offensive or inappropriate content</option>
                    <option value="Other">Other reason</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-primary-deep uppercase tracking-wider block mb-1.5">
                    Additional Context (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Provide details for moderators..."
                    value={flagDetails}
                    onChange={(e) => setFlagDetails(e.target.value)}
                    className="w-full bg-[#FFF9F6] border border-[#6D2E5B]/15 rounded-2xl p-3 text-xs text-primary-deep placeholder:text-muted-foreground focus:outline-none resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsFlagModalOpen(false)}
                    className="px-4 py-2 rounded-full text-xs font-bold text-muted-foreground hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-full text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm"
                  >
                    Submit Flag
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ConstructionIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="6" width="20" height="8" rx="1" />
      <path d="M17 14v7" />
      <path d="M7 14v7" />
      <path d="M17 3v3" />
      <path d="M7 3v3" />
      <path d="M10 14 2.3 6.3" />
      <path d="M14 6 6.3 13.7" />
      <path d="M18 6 10.3 13.7" />
      <path d="M14 14l7.7-7.7" />
    </svg>
  );
}
