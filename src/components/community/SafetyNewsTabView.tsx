import { useState, useEffect } from "react";
import {
  Newspaper,
  Search,
  Bookmark,
  ExternalLink,
  Plus,
  RefreshCw,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  X,
  MapPin,
  Archive,
  Trash2,
  AlertTriangle,
  Clock,
  Globe2,
} from "lucide-react";
import {
  getSafetyNewsFeed,
  getSafetyNewsSyncStatus,
  triggerSafetyNewsSync,
  toggleNewsBookmark,
  createSafetyNewsArticle,
  updateSafetyNewsArticleStatus,
  deleteSafetyNewsArticle,
  fetchUrlMetadata,
} from "@/lib/safety-news.server";
import { toast } from "sonner";
import { formatDistanceToNow, format } from "date-fns";

interface SafetyNewsTabViewProps {
  currentUser: any;
}

const INCIDENT_CATEGORIES = [
  { id: "ALL", label: "All Incidents" },
  { id: "SEXUAL_ASSAULT", label: "Sexual Assault & Violence" },
  { id: "HARASSMENT_STALKING", label: "Harassment & Stalking" },
  { id: "DOMESTIC_DOWRY", label: "Domestic & Dowry" },
  { id: "KIDNAPPING_TRAFFICKING", label: "Kidnapping & Trafficking" },
  { id: "CYBER_HARASSMENT", label: "Cyberstalking & Abuse" },
  { id: "HOMICIDE_VIOLENCE", label: "Severe Violence & Attacks" },
  { id: "ADVISORY_INVESTIGATION", label: "Advisories & Legal Action" },
];

const TIMEFRAMES = [
  { id: "all", label: "All Time" },
  { id: "24h", label: "Last 24 Hours" },
  { id: "7d", label: "Last 7 Days" },
];

const LANGUAGES = [
  { id: "ALL", label: "All Languages" },
  { id: "en", label: "English" },
  { id: "hi", label: "हिंदी (Hindi)" },
  { id: "bn", label: "বাংলা (Bengali)" },
];

const INDIA_LOCATIONS = [
  { id: "ALL", label: "All India (National & States)" },
  { id: "National", label: "National (Pan-India Updates)" },
  { id: "Andhra Pradesh", label: "Andhra Pradesh" },
  { id: "Arunachal Pradesh", label: "Arunachal Pradesh" },
  { id: "Assam", label: "Assam" },
  { id: "Bihar", label: "Bihar" },
  { id: "Chandigarh", label: "Chandigarh (UT)" },
  { id: "Chhattisgarh", label: "Chhattisgarh" },
  { id: "Delhi", label: "Delhi NCR" },
  { id: "Goa", label: "Goa" },
  { id: "Gujarat", label: "Gujarat" },
  { id: "Haryana", label: "Haryana" },
  { id: "Himachal Pradesh", label: "Himachal Pradesh" },
  { id: "Jammu and Kashmir", label: "Jammu & Kashmir (UT)" },
  { id: "Jharkhand", label: "Jharkhand" },
  { id: "Karnataka", label: "Karnataka" },
  { id: "Kerala", label: "Kerala" },
  { id: "Ladakh", label: "Ladakh (UT)" },
  { id: "Madhya Pradesh", label: "Madhya Pradesh" },
  { id: "Maharashtra", label: "Maharashtra" },
  { id: "Manipur", label: "Manipur" },
  { id: "Meghalaya", label: "Meghalaya" },
  { id: "Mizoram", label: "Mizoram" },
  { id: "Nagaland", label: "Nagaland" },
  { id: "Odisha", label: "Odisha" },
  { id: "Puducherry", label: "Puducherry (UT)" },
  { id: "Punjab", label: "Punjab" },
  { id: "Rajasthan", label: "Rajasthan" },
  { id: "Sikkim", label: "Sikkim" },
  { id: "Tamil Nadu", label: "Tamil Nadu" },
  { id: "Telangana", label: "Telangana" },
  { id: "Tripura", label: "Tripura" },
  { id: "Uttar Pradesh", label: "Uttar Pradesh" },
  { id: "Uttarakhand", label: "Uttarakhand" },
  { id: "West Bengal", label: "West Bengal" },
  { id: "Location unspecified", label: "Location Unspecified" },
];

export function SafetyNewsTabView({ currentUser }: SafetyNewsTabViewProps) {
  const [loading, setLoading] = useState(true);
  const [articles, setArticles] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Sync state
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{
    lastSyncedAt: string | null;
    lastStatus: string;
    lastError: string | null;
    totalArticles: number;
    providerBreakdown?: { newsApi: number; gnews: number; verifiedPress: number };
    freshnessNotice?: string;
  } | null>(null);

  // Failed image tracker for fallback
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Filter states
  const [search, setSearch] = useState("");
  const [incidentCategory, setIncidentCategory] = useState("ALL");
  const [location, setLocation] = useState("ALL");
  const [timeframe, setTimeframe] = useState<"24h" | "7d" | "all">("all");
  const [language, setLanguage] = useState<"ALL" | "en" | "hi" | "bn">("ALL");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  // Moderator creation modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSummary, setNewSummary] = useState("");
  const [newSourceName, setNewSourceName] = useState("");
  const [newSourceUrl, setNewSourceUrl] = useState("");
  const [newThumbnailUrl, setNewThumbnailUrl] = useState("");
  const [newLocationTag, setNewLocationTag] = useState("National (All India)");
  const [newCategory, setNewCategory] = useState<
    "BRIEFING" | "LEGAL_RIGHTS" | "TRANSIT" | "ADVISORY" | "POLICY" | "COMMUNITY"
  >("BRIEFING");
  const [newIncidentCategory, setNewIncidentCategory] = useState("ADVISORY_INVESTIGATION");
  const [newContentWarning, setNewContentWarning] = useState("");
  const [isSubmittingArticle, setIsSubmittingArticle] = useState(false);
  const [isFetchingMeta, setIsFetchingMeta] = useState(false);

  const loadSyncState = async () => {
    try {
      const res = await getSafetyNewsSyncStatus();
      if (res.success) {
        setSyncStatus(res);
      }
    } catch {
      // Graceful ignore
    }
  };

  const loadNews = async () => {
    setLoading(true);
    try {
      const res = await getSafetyNewsFeed({
        data: {
          search: search.trim() || undefined,
          incidentCategory: incidentCategory !== "ALL" ? incidentCategory : undefined,
          location: location !== "ALL" ? location : undefined,
          timeframe: timeframe !== "all" ? timeframe : undefined,
          language: language !== "ALL" ? language : undefined,
          bookmarkedOnly,
          page,
          limit: 9,
        },
      });

      if (res.success) {
        setArticles(res.articles);
        setTotal(res.total);
        setTotalPages(res.totalPages);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load safety news.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews();
    loadSyncState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, incidentCategory, location, timeframe, language, bookmarkedOnly, page]);

  const handleRefreshSync = async () => {
    setSyncing(true);
    try {
      const res = await triggerSafetyNewsSync({ data: { force: true } });
      if (res.success) {
        toast.success(res.message);
        await Promise.all([loadNews(), loadSyncState()]);
      } else {
        toast.info(res.message);
      }
    } catch (err: any) {
      toast.error(err.message || "Could not sync news.");
    } finally {
      setSyncing(false);
    }
  };

  const handleBookmarkToggle = async (articleId: string) => {
    if (!currentUser) {
      toast.error("Please sign in to save articles to your bookmarks.");
      return;
    }

    try {
      const res = await toggleNewsBookmark({ data: { articleId } });
      if (res.success) {
        setArticles((prev) =>
          prev.map((a) => (a.id === articleId ? { ...a, isBookmarked: res.isBookmarked } : a)),
        );
        toast.success(res.isBookmarked ? "Article bookmarked." : "Bookmark removed.");
      }
    } catch (err: any) {
      toast.error(err.message || "Could not update bookmark.");
    }
  };

  const handleArchiveArticle = async (articleId: string) => {
    try {
      const res = await updateSafetyNewsArticleStatus({
        data: { articleId, status: "ARCHIVED" },
      });
      if (res.success) {
        toast.success("Article archived from feed.");
        setArticles((prev) => prev.filter((a) => a.id !== articleId));
        setTotal((prev) => Math.max(0, prev - 1));
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to archive article.");
    }
  };

  const handleDeleteArticle = async (articleId: string) => {
    if (!confirm("Are you sure you want to permanently delete this safety news article?")) {
      return;
    }
    try {
      const res = await deleteSafetyNewsArticle({ data: { articleId } });
      if (res.success) {
        toast.success("Article permanently removed.");
        setArticles((prev) => prev.filter((a) => a.id !== articleId));
        setTotal((prev) => Math.max(0, prev - 1));
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to delete article.");
    }
  };

  const handleFetchUrlMetadata = async () => {
    if (!newSourceUrl || !newSourceUrl.startsWith("http")) {
      toast.error("Please enter a valid source URL starting with http:// or https://");
      return;
    }

    setIsFetchingMeta(true);
    try {
      const res = await fetchUrlMetadata({ data: { url: newSourceUrl } });
      if (res.success && res.metadata) {
        const meta = res.metadata;
        if (meta.title && !newTitle) setNewTitle(meta.title);
        if (meta.description && !newSummary) setNewSummary(meta.description);
        if (meta.siteName && !newSourceName) setNewSourceName(meta.siteName);
        if (meta.image && !newThumbnailUrl) setNewThumbnailUrl(meta.image);
        toast.success("Article metadata fetched.");
      } else {
        toast.info("Could not auto-fetch metadata. Please enter details manually.");
      }
    } catch (err: any) {
      toast.error(err.message || "Metadata fetch failed.");
    } finally {
      setIsFetchingMeta(false);
    }
  };

  const handleCreateArticleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSummary.trim() || !newSourceName.trim() || !newSourceUrl.trim()) {
      toast.error("Please complete all required fields.");
      return;
    }

    setIsSubmittingArticle(true);
    try {
      const res = await createSafetyNewsArticle({
        data: {
          title: newTitle.trim(),
          summary: newSummary.trim(),
          sourceName: newSourceName.trim(),
          sourceUrl: newSourceUrl.trim(),
          thumbnailUrl: newThumbnailUrl.trim() || undefined,
          locationTag: newLocationTag.trim(),
          category: newCategory,
          incidentCategory: newIncidentCategory,
          contentWarning: newContentWarning.trim() || undefined,
        },
      });

      if (res.success) {
        toast.success("Safety news article published.");
        setIsAddModalOpen(false);
        setNewTitle("");
        setNewSummary("");
        setNewSourceName("");
        setNewSourceUrl("");
        setNewThumbnailUrl("");
        setNewContentWarning("");
        loadNews();
        loadSyncState();
      }
    } catch (err: any) {
      toast.error(err.message || "Could not publish article.");
    } finally {
      setIsSubmittingArticle(false);
    }
  };

  const handleImageError = (articleId: string) => {
    setFailedImages((prev) => ({ ...prev, [articleId]: true }));
  };

  const isModerator = currentUser?.role === "ADMIN" || currentUser?.role === "MODERATOR";
  const hasActiveFilters = Boolean(
    search.trim() ||
    incidentCategory !== "ALL" ||
    location !== "ALL" ||
    timeframe !== "all" ||
    language !== "ALL" ||
    bookmarkedOnly,
  );

  const clearAllFilters = () => {
    setSearch("");
    setIncidentCategory("ALL");
    setLocation("ALL");
    setTimeframe("all");
    setLanguage("ALL");
    setBookmarkedOnly(false);
    setPage(1);
  };

  const getIncidentBadgeStyle = (cat?: string) => {
    switch (cat) {
      case "SEXUAL_ASSAULT":
        return "bg-rose-50 text-rose-800 border-rose-200";
      case "HARASSMENT_STALKING":
        return "bg-purple-50 text-purple-800 border-purple-200";
      case "DOMESTIC_DOWRY":
        return "bg-amber-50 text-amber-800 border-amber-200";
      case "KIDNAPPING_TRAFFICKING":
        return "bg-orange-50 text-orange-800 border-orange-200";
      case "CYBER_HARASSMENT":
        return "bg-indigo-50 text-indigo-800 border-indigo-200";
      case "HOMICIDE_VIOLENCE":
        return "bg-red-50 text-red-900 border-red-200";
      case "ADVISORY_INVESTIGATION":
      default:
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#F1D6E2] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-3xl font-bold text-[#4A1535]">India Safety News</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FAF1F6] text-[#5C1D4A] border border-[#F1D6E2] text-[10px] font-bold uppercase tracking-wider">
              Pan-India Live Feed
            </span>
          </div>
          <p className="text-xs md:text-sm text-[#7A4C6D] mt-1">
            Verified reporting on crimes and safety incidents affecting women and girls across all
            28 Indian states and 8 union territories, powered by NewsAPI and GNews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          {/* Refresh / Sync Button */}
          <button
            onClick={handleRefreshSync}
            disabled={syncing}
            className="px-4 py-2 rounded-full border border-[#F1D6E2] bg-white text-[#5C1D4A] text-xs font-semibold hover:bg-[#FAF1F6] transition shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-60"
            title="Ingest fresh safety news across India from NewsAPI and GNews"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin text-[#5C1D4A]" : ""}`} />
            <span>{syncing ? "Syncing Providers..." : "Sync Latest News"}</span>
          </button>

          {/* Moderator Creation Action */}
          {isModerator && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-5 py-2 rounded-full bg-[#5C1D4A] text-white text-xs font-semibold hover:bg-[#4A1535] transition shadow-xs flex items-center gap-2 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Verified Article</span>
            </button>
          )}
        </div>
      </div>

      {/* Sync Status Error Warning */}
      {syncStatus?.lastStatus === "ERROR" && syncStatus?.lastError && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-semibold">Notice:</span> One or more external provider endpoints
            encountered an issue ({syncStatus.lastError}). Displaying verified cached articles.
          </div>
        </div>
      )}

      {/* Search Bar + State/UT Selector + Language & Timeframe */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#8B5B7D]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search news by incident, city, state, or publisher..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full border border-[#F1D6E2] bg-white text-xs text-[#4A1535] placeholder:text-[#8B5B7D] focus:outline-none focus:border-[#5C1D4A]"
            />
          </div>

          {/* State / UT Selector across all 28 states & 8 UTs */}
          <div className="relative flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-full border border-[#F1D6E2]">
            <MapPin className="h-4 w-4 text-[#5C1D4A] shrink-0" />
            <select
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setPage(1);
              }}
              className="bg-transparent text-xs text-[#4A1535] font-semibold focus:outline-none cursor-pointer pr-2 max-w-[200px] truncate"
            >
              {INDIA_LOCATIONS.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.label}
                </option>
              ))}
            </select>
          </div>

          {/* Timeframe Selector */}
          <div className="flex items-center rounded-full bg-white border border-[#F1D6E2] p-0.5 text-xs">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf.id}
                onClick={() => {
                  setTimeframe(tf.id as any);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-full font-semibold transition cursor-pointer text-[11px] ${
                  timeframe === tf.id
                    ? "bg-[#5C1D4A] text-white shadow-xs"
                    : "text-[#7A4C6D] hover:text-[#5C1D4A]"
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          {/* Language Selector */}
          <div className="relative flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-[#F1D6E2]">
            <Globe2 className="h-3.5 w-3.5 text-[#5C1D4A] shrink-0" />
            <select
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value as any);
                setPage(1);
              }}
              className="bg-transparent text-xs text-[#4A1535] font-semibold focus:outline-none cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Incident Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {INCIDENT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setIncidentCategory(cat.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  incidentCategory === cat.id
                    ? "bg-[#5C1D4A] text-white shadow-xs"
                    : "bg-white text-[#7A4C6D] border border-[#F1D6E2] hover:bg-[#FAF1F6]"
                }`}
              >
                {cat.label}
              </button>
            ))}

            <button
              onClick={() => {
                setBookmarkedOnly(!bookmarkedOnly);
                setPage(1);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                bookmarkedOnly
                  ? "bg-[#5C1D4A] text-white shadow-xs"
                  : "bg-white text-[#7A4C6D] border border-[#F1D6E2] hover:bg-[#FAF1F6]"
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${bookmarkedOnly ? "fill-white" : ""}`} />
              <span>Bookmarked</span>
            </button>
          </div>

          {/* Result summary and clear action */}
          <div className="flex items-center gap-3 text-xs text-[#7A4C6D]">
            <span>
              {loading ? "Searching..." : `Showing ${articles.length} of ${total} verified reports`}
            </span>

            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 font-semibold text-[#5C1D4A] hover:underline cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>Clear filters</span>
              </button>
            )}

            {syncStatus?.lastSyncedAt && !hasActiveFilters && (
              <span className="hidden sm:inline text-[11px] text-[#8B5B7D]">
                • Synced{" "}
                {formatDistanceToNow(new Date(syncStatus.lastSyncedAt), { addSuffix: true })}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* News Grid */}
      {loading ? (
        <div className="py-20 text-center flex items-center justify-center gap-2 text-xs text-[#8B5B7D]">
          <RefreshCw className="h-5 w-5 animate-spin text-[#5C1D4A]" />
          Loading India safety reporting...
        </div>
      ) : articles.length === 0 ? (
        <div className="bg-white rounded-3xl p-14 text-center border border-[#F1D6E2] space-y-3 shadow-xs">
          <div className="h-16 w-16 mx-auto rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A]">
            <Newspaper className="h-8 w-8" />
          </div>
          <h3 className="font-serif text-2xl font-bold text-[#4A1535]">
            {hasActiveFilters ? "No reports match your filters." : "No news available yet."}
          </h3>
          <p className="text-xs md:text-sm text-[#7A4C6D] max-w-md mx-auto leading-relaxed">
            {hasActiveFilters
              ? "Try resetting the timeframe, selecting All India, or expanding incident categories."
              : "Synchronize live reports from NewsAPI and GNews across Indian states."}
          </p>

          <div className="pt-2">
            {hasActiveFilters ? (
              <button
                onClick={clearAllFilters}
                className="px-5 py-2 rounded-full bg-[#5C1D4A] text-white text-xs font-semibold hover:bg-[#4A1535] transition cursor-pointer"
              >
                Clear all filters
              </button>
            ) : (
              <button
                onClick={handleRefreshSync}
                disabled={syncing}
                className="px-5 py-2 rounded-full bg-[#5C1D4A] text-white text-xs font-semibold hover:bg-[#4A1535] transition cursor-pointer disabled:opacity-50"
              >
                {syncing ? "Fetching Providers..." : "Fetch Latest India Safety News"}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => {
            let formattedDate = "Publication date unavailable";
            let timeAgo = "";
            try {
              const pDate = new Date(article.publishedAt);
              if (!isNaN(pDate.getTime())) {
                timeAgo = formatDistanceToNow(pDate, { addSuffix: true });
                formattedDate = format(pDate, "dd MMM yyyy, HH:mm");
              }
            } catch {
              // fallback
            }

            const hasValidImage = article.thumbnailUrl && !failedImages[article.id];
            const badgeClass = getIncidentBadgeStyle(article.incidentCategory);

            return (
              <div
                key={article.id}
                className="bg-white rounded-3xl overflow-hidden border border-[#F1D6E2] shadow-[0_2px_8px_rgba(92,29,74,0.04)] flex flex-col justify-between hover:border-[#5C1D4A]/40 transition group"
              >
                <div>
                  {/* Thumbnail / Header */}
                  <div className="h-44 w-full bg-[#FAF1F6] overflow-hidden flex items-center justify-center relative">
                    {hasValidImage ? (
                      <img
                        src={article.thumbnailUrl}
                        alt={article.title}
                        onError={() => handleImageError(article.id)}
                        className="h-full w-full object-cover group-hover:scale-102 transition duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-[#8B5B7D]/40">
                        <Newspaper className="h-10 w-10 text-[#8B5B7D]/60" />
                        <span className="text-[10px] mt-1 font-semibold text-[#8B5B7D]">
                          {article.sourceName}
                        </span>
                      </div>
                    )}

                    {/* Category & Location Badges */}
                    <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-1.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider backdrop-blur-xs shadow-xs ${badgeClass}`}
                      >
                        {article.incidentLabel || "Safety Update"}
                      </span>

                      {article.locationTag && (
                        <span className="px-2.5 py-0.5 rounded-full bg-white/95 backdrop-blur-xs text-[10px] font-semibold text-[#7A4C6D] flex items-center gap-1 shadow-xs border border-[#F1D6E2]">
                          <MapPin className="h-2.5 w-2.5 text-[#5C1D4A]" />
                          <span className="max-w-[140px] truncate">{article.locationTag}</span>
                        </span>
                      )}
                    </div>

                    {/* Language & Delay Tags */}
                    <div className="absolute bottom-2 left-3 flex items-center gap-1.5">
                      {article.language && article.language !== "en" && (
                        <span className="px-2 py-0.5 rounded-md bg-[#4A1535]/90 backdrop-blur-xs text-[10px] font-bold text-white">
                          {article.language === "hi"
                            ? "हिंदी"
                            : article.language === "bn"
                              ? "বাংলা"
                              : article.language.toUpperCase()}
                        </span>
                      )}
                      {article.isDelayed && (
                        <span
                          className="px-2 py-0.5 rounded-md bg-amber-900/80 backdrop-blur-xs text-[9px] font-medium text-amber-100 flex items-center gap-1"
                          title="Article indexed via GNews developer plan (~12h indexing buffer)"
                        >
                          <Clock className="h-2.5 w-2.5" />
                          <span>12h buffer</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5 space-y-2.5">
                    {/* Publisher & Relative Age */}
                    <div className="text-[11px] text-[#8B5B7D] flex items-center justify-between">
                      <span className="font-semibold text-[#5C1D4A]">{article.sourceName}</span>
                      <span title={formattedDate}>{timeAgo || formattedDate}</span>
                    </div>

                    {/* Headline */}
                    <h3 className="font-serif font-bold text-base text-[#4A1535] leading-snug line-clamp-2">
                      {article.title}
                    </h3>

                    {/* Sensitive Reporting Content Warning */}
                    {article.contentWarning && (
                      <div className="flex items-center gap-1.5 text-[10px] text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200/60">
                        <ShieldAlert className="h-3 w-3 shrink-0 text-amber-600" />
                        <span>{article.contentWarning}</span>
                      </div>
                    )}

                    {/* Summary */}
                    <p className="text-xs text-[#5A365F] leading-relaxed line-clamp-3">
                      {article.summary}
                    </p>

                    {/* Legal Attribution Disclaimer */}
                    <div className="pt-1 text-[10px] text-[#8B5B7D] italic border-t border-[#F5E5EF]/60">
                      Reported by {article.sourceName}. Allegations subject to legal due process
                      under Indian law.
                    </div>
                  </div>
                </div>

                <div>
                  {/* Moderator Controls Bar */}
                  {isModerator && (
                    <div className="px-5 py-2 bg-[#FAF1F6]/60 border-t border-[#F5E5EF] flex items-center justify-between text-[11px] text-[#7A4C6D]">
                      <span className="font-semibold text-[#5C1D4A]">Moderator:</span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleArchiveArticle(article.id)}
                          className="hover:text-[#5C1D4A] flex items-center gap-1 cursor-pointer"
                          title="Archive article from feed"
                        >
                          <Archive className="h-3 w-3" />
                          <span>Archive</span>
                        </button>
                        <button
                          onClick={() => handleDeleteArticle(article.id)}
                          className="hover:text-red-600 flex items-center gap-1 cursor-pointer"
                          title="Permanently remove article"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Footer with External Link & Bookmark */}
                  <div className="p-5 pt-3 flex items-center justify-between border-t border-[#F5E5EF]">
                    <a
                      href={article.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C1D4A] hover:underline"
                    >
                      <span>Read original source</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>

                    <button
                      onClick={() => handleBookmarkToggle(article.id)}
                      className="p-2 rounded-full hover:bg-[#FAF1F6] text-[#7A4C6D] hover:text-[#5C1D4A] transition cursor-pointer"
                      title={article.isBookmarked ? "Remove bookmark" : "Bookmark article"}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          article.isBookmarked ? "fill-[#5C1D4A] text-[#5C1D4A]" : ""
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-full border border-[#F1D6E2] bg-white text-[#5C1D4A] disabled:opacity-40 hover:bg-[#FAF1F6] transition cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-xs font-semibold text-[#7A4C6D] px-3">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-full border border-[#F1D6E2] bg-white text-[#5C1D4A] disabled:opacity-40 hover:bg-[#FAF1F6] transition cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Moderator Article Creation Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 border border-[#F1D6E2] shadow-xl max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-[#F1D6E2] pb-3">
              <h2 className="font-serif text-xl font-bold text-[#4A1535]">
                Add Verified Safety Article
              </h2>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-full hover:bg-[#FAF1F6] text-[#7A4C6D] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateArticleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#4A1535] mb-1">
                  Source URL <span className="text-rose-500">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={newSourceUrl}
                    onChange={(e) => setNewSourceUrl(e.target.value)}
                    placeholder="https://..."
                    required
                    className="flex-1 px-3.5 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                  />
                  <button
                    type="button"
                    onClick={handleFetchUrlMetadata}
                    disabled={isFetchingMeta}
                    className="px-3.5 py-2 rounded-xl bg-[#FAF1F6] text-[#5C1D4A] border border-[#F1D6E2] text-xs font-semibold hover:bg-[#F5E5EF] transition cursor-pointer disabled:opacity-50"
                  >
                    {isFetchingMeta ? "Fetching..." : "Auto-fill"}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A1535] mb-1">
                  Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Official headline or brief title..."
                  required
                  maxLength={200}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A1535] mb-1">
                  Publisher / Source Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={newSourceName}
                  onChange={(e) => setNewSourceName(e.target.value)}
                  placeholder="e.g. Indian Express, The Hindu, Police Bulletin"
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4A1535] mb-1">
                    Incident Category
                  </label>
                  <select
                    value={newIncidentCategory}
                    onChange={(e) => setNewIncidentCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                  >
                    {INCIDENT_CATEGORIES.filter((c) => c.id !== "ALL").map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A1535] mb-1">
                    State / Location Tag
                  </label>
                  <select
                    value={newLocationTag}
                    onChange={(e) => setNewLocationTag(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                  >
                    {INDIA_LOCATIONS.filter((l) => l.id !== "ALL").map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A1535] mb-1">
                  Summary / Excerpt <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  rows={3}
                  required
                  maxLength={1000}
                  placeholder="Factual summary of the safety incident, advisory, or legal action..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A1535] mb-1">
                  Thumbnail Image URL (Optional)
                </label>
                <input
                  type="url"
                  value={newThumbnailUrl}
                  onChange={(e) => setNewThumbnailUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A1535] mb-1">
                  Content Warning (Optional)
                </label>
                <input
                  type="text"
                  value={newContentWarning}
                  onChange={(e) => setNewContentWarning(e.target.value)}
                  placeholder="e.g. Sensitive: Reports sexual assault or severe violence"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-[#F1D6E2] text-[#7A4C6D] text-xs font-semibold hover:bg-[#FAF1F6] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingArticle}
                  className="px-5 py-2 rounded-full bg-[#5C1D4A] text-white text-xs font-semibold hover:bg-[#4A1535] transition cursor-pointer disabled:opacity-50"
                >
                  {isSubmittingArticle ? "Publishing..." : "Publish Article"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
