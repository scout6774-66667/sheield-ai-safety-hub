import { useState } from "react";
import { ArrowRight, Newspaper } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
  thumbnailUrl?: string | null;
  locationTag?: string;
  category: string;
  publishedAt: string;
}

interface SafetyNewsSidebarCardProps {
  articles: NewsItem[];
  loading: boolean;
  onViewAll: () => void;
}

export function SafetyNewsSidebarCard({
  articles,
  loading,
  onViewAll,
}: SafetyNewsSidebarCardProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <div className="bg-white rounded-3xl p-5 md:p-6 border border-[#F1D6E2] shadow-[0_2px_8px_rgba(92,29,74,0.04)] space-y-4">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-xl font-bold text-[#4A1535]">Safety News</h3>
        <button
          onClick={onViewAll}
          className="text-xs font-semibold text-[#5C1D4A] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <span>View all</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Article List */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-6 text-center text-xs text-[#8B5B7D]">Loading safety news...</div>
        ) : articles.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#8B5B7D] space-y-1">
            <div className="h-10 w-10 mx-auto rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A] mb-2">
              <Newspaper className="h-5 w-5" />
            </div>
            <p className="font-semibold text-[#4A1535]">No news available yet.</p>
            <p className="text-[11px]">
              Reviewed safety alerts and policy updates will appear here.
            </p>
          </div>
        ) : (
          articles.slice(0, 3).map((article) => {
            const timeAgo = formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true });
            const hasValidImage = article.thumbnailUrl && !failedImages[article.id];

            return (
              <div
                key={article.id}
                className="group flex gap-3.5 items-start p-2.5 rounded-2xl hover:bg-[#FAF1F6]/50 transition-all border border-transparent hover:border-[#F1D6E2]"
              >
                {/* Permitted Thumbnail */}
                <div className="h-16 w-16 rounded-xl overflow-hidden bg-[#FAF1F6] shrink-0 border border-[#EDCFDD] flex items-center justify-center text-[#5C1D4A]">
                  {hasValidImage ? (
                    <img
                      src={article.thumbnailUrl!}
                      alt={article.title}
                      onError={() => setFailedImages((prev) => ({ ...prev, [article.id]: true }))}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Newspaper className="h-6 w-6 text-[#8B5B7D]" />
                  )}
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1 space-y-1">
                  <h4 className="font-serif font-bold text-xs md:text-sm text-[#4A1535] group-hover:text-[#5C1D4A] leading-snug line-clamp-2">
                    {article.title}
                  </h4>
                  <div className="text-[11px] text-[#8B5B7D] truncate">
                    <span>{article.sourceName}</span>
                    <span> • </span>
                    <span>{timeAgo}</span>
                  </div>
                  <div className="pt-0.5">
                    <a
                      href={article.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5C1D4A] hover:underline"
                    >
                      <span>Read source</span>
                      <ArrowRight className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
