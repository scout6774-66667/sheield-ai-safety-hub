import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Newspaper,
  Search,
  Bookmark,
  ExternalLink,
  Plus,
  RefreshCw,
  ArrowLeft,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import {
  getSafetyNewsFeed,
  toggleNewsBookmark,
  createSafetyNewsArticle,
  fetchUrlMetadata,
} from "@/lib/safety-news.server";
import { getCurrentUser } from "@/lib/auth.server";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Sections";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/safety-news")({
  head: () => ({
    meta: [
      { title: "Safety News — SHEield AI" },
      {
        name: "description",
        content:
          "Sourced women's safety briefings, legal rights updates, transit advisories, and official alerts.",
      },
    ],
  }),
  component: SafetyNewsPage,
});

function SafetyNewsPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [articles, setArticles] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [location, setLocation] = useState("ALL");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  // Moderator creation modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSummary, setNewSummary] = useState("");
  const [newSourceName, setNewSourceName] = useState("");
  const [newSourceUrl, setNewSourceUrl] = useState("");
  const [newThumbnailUrl, setNewThumbnailUrl] = useState("");
  const [newLocationTag, setNewLocationTag] = useState("National");
  const [newCategory, setNewCategory] = useState<
    "BRIEFING" | "LEGAL_RIGHTS" | "TRANSIT" | "ADVISORY" | "POLICY" | "COMMUNITY"
  >("BRIEFING");
  const [newContentWarning, setNewContentWarning] = useState("");
  const [isSubmittingArticle, setIsSubmittingArticle] = useState(false);
  const [isFetchingMeta, setIsFetchingMeta] = useState(false);

  // Check user
  useEffect(() => {
    getCurrentUser()
      .then((res) => setCurrentUser(res.user))
      .catch(() => setCurrentUser(null));
  }, []);

  const loadNews = async () => {
    setLoading(true);
    try {
      const res = await getSafetyNewsFeed({
        data: {
          search: search.trim() || undefined,
          category: category !== "ALL" ? category : undefined,
          location: location !== "ALL" ? location : undefined,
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category, location, bookmarkedOnly, page]);

  const handleToggleBookmark = async (articleId: string) => {
    if (!currentUser) {
      toast.error("Please log in to bookmark news articles.");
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
      toast.error(err.message || "Failed to update bookmark.");
    }
  };

  const handleUrlBlur = async () => {
    if (!newSourceUrl.trim() || newTitle.trim()) return;
    setIsFetchingMeta(true);
    try {
      const res = await fetchUrlMetadata({ data: { url: newSourceUrl.trim() } });
      if (res.success && res.metadata) {
        if (res.metadata.title) setNewTitle(res.metadata.title);
        if (res.metadata.description) setNewSummary(res.metadata.description);
        if (res.metadata.siteName) setNewSourceName(res.metadata.siteName);
        if (res.metadata.image) setNewThumbnailUrl(res.metadata.image);
      }
    } catch {
      // Graceful fallback
    } finally {
      setIsFetchingMeta(false);
    }
  };

  const handleCreateArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || newTitle.trim().length < 5) {
      toast.error("Title must be at least 5 characters.");
      return;
    }
    if (!newSummary.trim() || newSummary.trim().length < 10) {
      toast.error("Summary must be at least 10 characters.");
      return;
    }
    if (!newSourceUrl.trim()) {
      toast.error("Source URL is required.");
      return;
    }

    setIsSubmittingArticle(true);
    try {
      const res = await createSafetyNewsArticle({
        data: {
          title: newTitle.trim(),
          summary: newSummary.trim(),
          sourceName: newSourceName.trim() || "News Desk",
          sourceUrl: newSourceUrl.trim(),
          thumbnailUrl: newThumbnailUrl.trim() || undefined,
          locationTag: newLocationTag.trim(),
          category: newCategory,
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
      }
    } catch (err: any) {
      toast.error(err.message || "Could not publish article.");
    } finally {
      setIsSubmittingArticle(false);
    }
  };

  const isModerator = currentUser?.role === "ADMIN" || currentUser?.role === "MODERATOR";

  return (
    <div className="min-h-screen bg-[#FFF9F6] text-[#6D2E5B] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
        {/* Top Navigation & Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#F1D6E2] pb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link
                to="/dashboard"
                search={{ tab: "Community" }}
                className="text-xs font-semibold text-[#5C1D4A] hover:underline flex items-center gap-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Her Community</span>
              </Link>
            </div>
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-[#4A1535]">
              Safety News
            </h1>
            <p className="text-xs md:text-sm text-[#7A4C6D] mt-1">
              Sourced women's safety alerts, legal rights briefings, and official transit updates.
            </p>
          </div>

          {isModerator && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-5 py-2.5 rounded-full bg-[#5C1D4A] text-white text-xs font-semibold hover:bg-[#4A1535] transition shadow-xs flex items-center gap-2 self-start md:self-auto cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Sourced Article</span>
            </button>
          )}
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#8B5B7D]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search news by headline, publisher, or keyword..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full border border-[#F1D6E2] bg-white text-xs text-[#4A1535] placeholder:text-[#8B5B7D] focus:outline-none focus:border-[#5C1D4A]"
            />
          </div>

          {/* Filters Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "ALL", label: "All Categories" },
              { id: "BRIEFING", label: "Briefings" },
              { id: "LEGAL_RIGHTS", label: "Know Your Rights" },
              { id: "TRANSIT", label: "Transit" },
              { id: "ADVISORY", label: "Advisories" },
              { id: "POLICY", label: "Policy & Law" },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setCategory(cat.id);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  category === cat.id
                    ? "bg-[#5C1D4A] text-white shadow-xs"
                    : "bg-white text-[#7A4C6D] border border-[#F1D6E2] hover:bg-[#FAF1F6]"
                }`}
              >
                {cat.label}
              </button>
            ))}

            {currentUser && (
              <button
                onClick={() => {
                  setBookmarkedOnly(!bookmarkedOnly);
                  setPage(1);
                }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  bookmarkedOnly
                    ? "bg-[#5C1D4A] text-white shadow-xs"
                    : "bg-white text-[#7A4C6D] border border-[#F1D6E2] hover:bg-[#FAF1F6]"
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>Bookmarked</span>
              </button>
            )}
          </div>
        </div>

        {/* News Grid */}
        {loading ? (
          <div className="py-20 text-center flex items-center justify-center gap-2 text-xs text-[#8B5B7D]">
            <RefreshCw className="h-5 w-5 animate-spin text-[#5C1D4A]" />
            Loading safety news...
          </div>
        ) : articles.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-[#F1D6E2] space-y-3 shadow-xs">
            <div className="h-16 w-16 mx-auto rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A]">
              <Newspaper className="h-8 w-8" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#4A1535]">No news available yet.</h3>
            <p className="text-xs md:text-sm text-[#7A4C6D] max-w-md mx-auto leading-relaxed">
              When reviewed articles, legal rights briefings, or official bulletins are published,
              they will appear here with original source attribution.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => {
              const timeAgo = formatDistanceToNow(new Date(article.publishedAt), {
                addSuffix: true,
              });

              return (
                <div
                  key={article.id}
                  className="bg-white rounded-3xl overflow-hidden border border-[#F1D6E2] shadow-[0_2px_8px_rgba(92,29,74,0.04)] flex flex-col justify-between hover:border-[#5C1D4A]/40 transition"
                >
                  <div>
                    {/* Thumbnail */}
                    <div className="h-44 w-full bg-[#FAF1F6] overflow-hidden flex items-center justify-center relative">
                      {article.thumbnailUrl ? (
                        <img
                          src={article.thumbnailUrl}
                          alt={article.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Newspaper className="h-12 w-12 text-[#8B5B7D]/40" />
                      )}

                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-xs text-[10px] font-bold text-[#5C1D4A] uppercase tracking-wider shadow-xs">
                        {article.category}
                      </span>
                    </div>

                    <div className="p-5 space-y-2.5">
                      <div className="text-[11px] text-[#8B5B7D] flex items-center justify-between">
                        <span>{article.sourceName}</span>
                        <span>{timeAgo}</span>
                      </div>

                      <h3 className="font-serif font-bold text-base text-[#4A1535] leading-snug line-clamp-2">
                        {article.title}
                      </h3>

                      {article.contentWarning && (
                        <div className="flex items-center gap-1.5 text-[10px] text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg">
                          <ShieldAlert className="h-3 w-3 shrink-0" />
                          <span>CW: {article.contentWarning}</span>
                        </div>
                      )}

                      <p className="text-xs text-[#5A365F] leading-relaxed line-clamp-3">
                        {article.summary}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 pt-0 flex items-center justify-between border-t border-[#F5E5EF] mt-3">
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
                      onClick={() => handleToggleBookmark(article.id)}
                      className={`p-1.5 rounded-full hover:bg-[#FAF1F6] transition cursor-pointer ${
                        article.isBookmarked ? "text-[#5C1D4A]" : "text-[#8B5B7D]"
                      }`}
                      title={article.isBookmarked ? "Remove Bookmark" : "Bookmark Article"}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${article.isBookmarked ? "fill-[#5C1D4A]" : ""}`}
                      />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-6">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-2 rounded-full border border-[#F1D6E2] bg-white text-[#5C1D4A] disabled:opacity-40 hover:bg-[#FAF1F6] transition"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-semibold text-[#4A1535]">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-2 rounded-full border border-[#F1D6E2] bg-white text-[#5C1D4A] disabled:opacity-40 hover:bg-[#FAF1F6] transition"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Moderator Sourced Article Creation Dialog */}
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setIsAddModalOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />
            <div className="relative w-full max-w-xl bg-white rounded-3xl p-6 md:p-8 shadow-2xl border border-[#F1D6E2] max-h-[90vh] overflow-y-auto z-10 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#F5E5EF]">
                <h3 className="font-serif text-xl font-bold text-[#4A1535]">
                  Add Sourced Safety News
                </h3>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1 rounded-full text-[#8B5B7D] hover:bg-[#FAF1F6]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreateArticle} className="space-y-4 text-xs text-[#5A365F]">
                <div>
                  <label className="block font-semibold text-[#4A1535] mb-1">
                    Source Article URL *
                  </label>
                  <input
                    type="url"
                    value={newSourceUrl}
                    onChange={(e) => setNewSourceUrl(e.target.value)}
                    onBlur={handleUrlBlur}
                    placeholder="https://example.com/safety-news-story"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                    required
                  />
                  {isFetchingMeta && (
                    <span className="text-[10px] text-[#5C1D4A] block mt-1 animate-pulse">
                      Validating safe URL and fetching metadata...
                    </span>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-[#4A1535] mb-1">Article Title *</label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Article headline"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#4A1535] mb-1">Publisher *</label>
                    <input
                      type="text"
                      value={newSourceName}
                      onChange={(e) => setNewSourceName(e.target.value)}
                      placeholder="e.g. City Desk or The Hindu"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#4A1535] mb-1">Category *</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as any)}
                      className="w-full px-3.5 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                    >
                      <option value="BRIEFING">Briefing</option>
                      <option value="LEGAL_RIGHTS">Know Your Rights</option>
                      <option value="TRANSIT">Transit</option>
                      <option value="ADVISORY">Advisory</option>
                      <option value="POLICY">Policy & Law</option>
                      <option value="COMMUNITY">Community</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#4A1535] mb-1">Summary *</label>
                  <textarea
                    value={newSummary}
                    onChange={(e) => setNewSummary(e.target.value)}
                    placeholder="Concise, non-graphic summary of the verified report..."
                    rows={3}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#4A1535] mb-1">Location Tag</label>
                    <input
                      type="text"
                      value={newLocationTag}
                      onChange={(e) => setNewLocationTag(e.target.value)}
                      placeholder="e.g. Kolkata, Delhi, National"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#4A1535] mb-1">
                      Content Warning (if sensitive)
                    </label>
                    <input
                      type="text"
                      value={newContentWarning}
                      onChange={(e) => setNewContentWarning(e.target.value)}
                      placeholder="e.g. Distressing themes"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-[#F5E5EF]">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 rounded-full border border-[#F1D6E2] text-[#7A4C6D]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingArticle}
                    className="px-6 py-2 rounded-full bg-[#5C1D4A] text-white font-semibold hover:bg-[#4A1535] disabled:opacity-50"
                  >
                    {isSubmittingArticle ? "Publishing..." : "Publish Article"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
