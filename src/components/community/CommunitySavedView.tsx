import { useState, useEffect } from "react";
import { Bookmark, MessageSquare, Newspaper, RefreshCw, ExternalLink } from "lucide-react";
import { getCommunityFeed } from "@/lib/her-community.server";
import { getSafetyNewsFeed } from "@/lib/safety-news.server";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export function CommunitySavedView() {
  const [activeTab, setActiveTab] = useState<"POSTS" | "NEWS">("POSTS");
  const [loading, setLoading] = useState(true);
  const [savedPosts, setSavedPosts] = useState<any[]>([]);
  const [savedNews, setSavedNews] = useState<any[]>([]);

  const loadSavedData = async () => {
    setLoading(true);
    try {
      if (activeTab === "POSTS") {
        const res = await getCommunityFeed({ data: { tab: "SAVED" } });
        if (res.success) {
          setSavedPosts(res.posts);
        }
      } else {
        const res = await getSafetyNewsFeed({ data: { bookmarkedOnly: true } });
        if (res.success) {
          setSavedNews(res.articles);
        }
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load saved items.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSavedData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  return (
    <div className="space-y-4">
      {/* Sub Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setActiveTab("POSTS")}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
            activeTab === "POSTS"
              ? "bg-[#5C1D4A] text-white shadow-xs"
              : "bg-white text-[#7A4C6D] border border-[#F1D6E2] hover:bg-[#FAF1F6]"
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          Saved Discussions & Reports
        </button>

        <button
          onClick={() => setActiveTab("NEWS")}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
            activeTab === "NEWS"
              ? "bg-[#5C1D4A] text-white shadow-xs"
              : "bg-white text-[#7A4C6D] border border-[#F1D6E2] hover:bg-[#FAF1F6]"
          }`}
        >
          <Newspaper className="h-3.5 w-3.5" />
          Saved Safety Articles
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-3xl p-12 text-center text-xs text-[#8B5B7D] border border-[#F1D6E2] flex items-center justify-center gap-2">
          <RefreshCw className="h-4 w-4 animate-spin text-[#5C1D4A]" />
          Loading saved items...
        </div>
      ) : activeTab === "POSTS" ? (
        savedPosts.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center text-xs text-[#8B5B7D] border border-[#F1D6E2] space-y-2">
            <div className="h-12 w-12 mx-auto rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A]">
              <Bookmark className="h-6 w-6" />
            </div>
            <h4 className="font-serif text-lg font-bold text-[#4A1535]">No saved posts yet.</h4>
            <p className="text-[11px] max-w-sm mx-auto">
              Click the bookmark icon on any community post or safety report to access it quickly
              here.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {savedPosts.map((post) => (
              <div
                key={post.id}
                className="bg-white rounded-3xl p-5 border border-[#F1D6E2] shadow-[0_2px_8px_rgba(92,29,74,0.04)] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif font-bold text-xs md:text-sm text-[#4A1535]">
                    {post.author.name}
                  </span>
                  <span className="text-[11px] text-[#8B5B7D]">
                    {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
                  </span>
                </div>
                {post.title && (
                  <h5 className="font-serif font-bold text-xs md:text-sm text-[#4A1535]">
                    {post.title}
                  </h5>
                )}
                <p className="text-xs text-[#5A365F] leading-relaxed">{post.content}</p>
                {post.locationName && (
                  <span className="inline-block text-[10px] text-[#5C1D4A] bg-[#FAF5F8] px-2.5 py-1 rounded-full border border-[#EDCFDD]">
                    {post.locationName}
                  </span>
                )}
              </div>
            ))}
          </div>
        )
      ) : savedNews.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center text-xs text-[#8B5B7D] border border-[#F1D6E2] space-y-2">
          <div className="h-12 w-12 mx-auto rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A]">
            <Newspaper className="h-6 w-6" />
          </div>
          <h4 className="font-serif text-lg font-bold text-[#4A1535]">No saved articles yet.</h4>
          <p className="text-[11px] max-w-sm mx-auto">
            Bookmark legal rights guides, city briefings, or transit advisories from the Safety News
            section.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {savedNews.map((article) => (
            <div
              key={article.id}
              className="bg-white rounded-3xl p-5 border border-[#F1D6E2] shadow-[0_2px_8px_rgba(92,29,74,0.04)] flex items-start gap-4"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <span className="text-[10px] uppercase font-bold text-[#5C1D4A]">
                  {article.category} • {article.sourceName}
                </span>
                <h4 className="font-serif font-bold text-sm md:text-base text-[#4A1535]">
                  {article.title}
                </h4>
                <p className="text-xs text-[#5A365F] line-clamp-2 leading-relaxed">
                  {article.summary}
                </p>
                <div className="pt-1">
                  <a
                    href={article.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C1D4A] hover:underline"
                  >
                    <span>Read source</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
