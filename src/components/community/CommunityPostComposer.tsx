import { useState } from "react";
import {
  MessageCircle,
  AlertTriangle,
  Newspaper,
  Send,
  X,
  MapPin,
  Clock,
  Link,
  Sparkles,
} from "lucide-react";
import { createCommunityPost } from "@/lib/her-community.server";
import { fetchUrlMetadata } from "@/lib/safety-news.server";
import { toast } from "sonner";

interface CommunityPostComposerProps {
  currentUser: {
    id: string;
    displayName: string;
    profileImage?: string | null;
  };
  circles?: Array<{ id: string; name: string }>;
  onPostCreated: () => void;
  onRequestMembership: () => void;
  isApproved: boolean;
}

export function CommunityPostComposer({
  currentUser,
  circles = [],
  onPostCreated,
  onRequestMembership,
  isApproved,
}: CommunityPostComposerProps) {
  const [activeType, setActiveType] = useState<"DISCUSSION" | "SAFETY_REPORT" | "NEWS_SHARE">(
    "DISCUSSION",
  );
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetchingMeta, setIsFetchingMeta] = useState(false);

  // Form Fields
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Local update");
  const [groupId, setGroupId] = useState<string>("");
  const [locationName, setLocationName] = useState("");
  const [incidentTime, setIncidentTime] = useState("");
  const [newsUrl, setNewsUrl] = useState("");
  const [newsTitle, setNewsTitle] = useState("");
  const [newsSource, setNewsSource] = useState("");

  const handleFocus = () => {
    if (!isApproved) {
      onRequestMembership();
      return;
    }
    setIsExpanded(true);
  };

  const handleSelectType = (type: "DISCUSSION" | "SAFETY_REPORT" | "NEWS_SHARE") => {
    if (!isApproved) {
      onRequestMembership();
      return;
    }
    setActiveType(type);
    setIsExpanded(true);
    if (type === "SAFETY_REPORT" && category === "Local update") {
      setCategory("Poor Lighting");
    }
  };

  const handleUrlBlur = async () => {
    if (!newsUrl.trim() || newsTitle.trim()) return;
    setIsFetchingMeta(true);
    try {
      const res = await fetchUrlMetadata({ data: { url: newsUrl.trim() } });
      if (res.success && res.metadata) {
        if (res.metadata.title) setNewsTitle(res.metadata.title);
        if (res.metadata.siteName) setNewsSource(res.metadata.siteName);
      }
    } catch {
      // Graceful fallback
    } finally {
      setIsFetchingMeta(false);
    }
  };

  const resetForm = () => {
    setContent("");
    setTitle("");
    setCategory("Local update");
    setGroupId("");
    setLocationName("");
    setIncidentTime("");
    setNewsUrl("");
    setNewsTitle("");
    setNewsSource("");
    setIsExpanded(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isApproved) {
      onRequestMembership();
      return;
    }

    // For Safety Reports, users often type their main message into "Report Title" and a short note (or nothing) in the top content box.
    const effectiveContent =
      content.trim().length >= 3
        ? content.trim()
        : title.trim().length >= 3
          ? `${title.trim()}${content.trim() ? " — " + content.trim() : ""}`
          : content.trim();

    if (!effectiveContent || effectiveContent.length < 3) {
      toast.error("Please enter post content or report title (minimum 3 characters).");
      return;
    }

    if (activeType === "SAFETY_REPORT") {
      if (!title.trim() || title.trim().length < 5) {
        toast.error("Safety report title must be at least 5 characters.");
        return;
      }
      if (!locationName.trim()) {
        toast.error("Approximate location is required for a safety report.");
        return;
      }
    } else if (activeType === "NEWS_SHARE") {
      if (!newsUrl.trim()) {
        toast.error("Please provide the source article URL.");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const res = await createCommunityPost({
        data: {
          postType: activeType,
          content: effectiveContent,
          title: title.trim() || undefined,
          category: activeType === "SAFETY_REPORT" ? category : undefined,
          groupId: groupId || undefined,
          locationName: locationName.trim() || undefined,
          incidentTime: incidentTime || undefined,
          newsUrl: newsUrl.trim() || undefined,
          newsTitle: newsTitle.trim() || undefined,
          newsSource: newsSource.trim() || undefined,
        },
      });

      if (res.success) {
        toast.success(res.message);
        resetForm();
        onPostCreated();
      }
    } catch (err: any) {
      toast.error(err.message || "Could not publish post. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const initials = currentUser.displayName
    ? currentUser.displayName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "ME";

  return (
    <div className="bg-white rounded-3xl p-5 border border-[#F1D6E2] shadow-[0_2px_8px_rgba(92,29,74,0.04)] transition-all">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Top row: Avatar + Input field */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full overflow-hidden bg-[#F5E5EF] text-[#5C1D4A] font-bold text-xs flex items-center justify-center shrink-0 border border-[#EDCFDD]">
            {currentUser.profileImage ? (
              <img
                src={currentUser.profileImage}
                alt={currentUser.displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <div className="flex-1 relative">
            <input
              type="text"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onFocus={handleFocus}
              placeholder={
                activeType === "SAFETY_REPORT"
                  ? "Summary or report details..."
                  : "Share an update or ask your community..."
              }
              className="w-full px-4 py-2.5 rounded-full border border-[#F1D6E2] bg-[#FAF5F8]/60 text-xs md:text-sm text-[#4A1535] placeholder:text-[#8B5B7D] focus:outline-none focus:border-[#5C1D4A] focus:bg-white transition-all shadow-2xs"
            />
          </div>
        </div>

        {/* Expanded forms for detailed post types */}
        {isExpanded && (
          <div className="pt-2 border-t border-[#F5E5EF] space-y-3.5 animate-fadeIn">
            {/* Header info based on active type */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5C1D4A]">
                {activeType === "DISCUSSION"
                  ? "Discussion Post"
                  : activeType === "SAFETY_REPORT"
                    ? "Community Safety Report"
                    : "Share Verified News"}
              </span>
              <button
                type="button"
                onClick={resetForm}
                className="text-[#8B5B7D] hover:text-[#4A1535] text-xs flex items-center gap-1"
              >
                <X className="h-3.5 w-3.5" /> Cancel
              </button>
            </div>

            {/* Safety Report Specific Fields */}
            {activeType === "SAFETY_REPORT" && (
              <div className="space-y-3 p-3.5 rounded-2xl bg-[#FAF1F6]/70 border border-[#F1D6E2] text-xs">
                <div>
                  <label className="block font-semibold text-[#4A1535] mb-1">Report Title *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Streetlights out near East Gate / Harassment at bus stand"
                    className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#4A1535] mb-1">Category *</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                    >
                      <option value="Poor Lighting">Poor Lighting</option>
                      <option value="Suspicious Activity">Suspicious Activity</option>
                      <option value="Harassment">Harassment</option>
                      <option value="Unsafe Road">Unsafe Road</option>
                      <option value="Transport Issue">Transport Issue</option>
                      <option value="Safe Haven">Safe Haven</option>
                      <option value="Local update">Local update</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#4A1535] mb-1">
                      Approximate Location *
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#8B5B7D]" />
                      <input
                        type="text"
                        value={locationName}
                        onChange={(e) => setLocationName(e.target.value)}
                        placeholder="e.g. Salt Lake, Sector V / Park Street"
                        className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#4A1535] mb-1">
                    Incident Time (if known)
                  </label>
                  <input
                    type="datetime-local"
                    value={incidentTime}
                    onChange={(e) => setIncidentTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#4A1535] mb-1">
                    Description & Precautions{" "}
                    <span className="text-[#8B5B7D] font-normal">
                      (optional if title is descriptive)
                    </span>
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={2}
                    placeholder="Provide additional details, exact landmarks, or precautions for other women..."
                    className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A] resize-none"
                  />
                </div>
              </div>
            )}

            {/* News Share Specific Fields */}
            {activeType === "NEWS_SHARE" && (
              <div className="space-y-3 p-3.5 rounded-2xl bg-[#FAF1F6]/70 border border-[#F1D6E2] text-xs">
                <div>
                  <label className="block font-semibold text-[#4A1535] mb-1">Source URL *</label>
                  <div className="relative">
                    <Link className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#8B5B7D]" />
                    <input
                      type="url"
                      value={newsUrl}
                      onChange={(e) => setNewsUrl(e.target.value)}
                      onBlur={handleUrlBlur}
                      placeholder="https://example.com/news/safety-update"
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                      required
                    />
                  </div>
                  {isFetchingMeta && (
                    <span className="text-[10px] text-[#5C1D4A] mt-1 block animate-pulse">
                      Checking URL & retrieving metadata...
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#4A1535] mb-1">Headline</label>
                    <input
                      type="text"
                      value={newsTitle}
                      onChange={(e) => setNewsTitle(e.target.value)}
                      placeholder="Article headline"
                      className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#4A1535] mb-1">Publisher</label>
                    <input
                      type="text"
                      value={newsSource}
                      onChange={(e) => setNewsSource(e.target.value)}
                      placeholder="e.g. City Desk or The Telegraph"
                      className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Optional Circle Selection */}
            {circles.length > 0 && (
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-[#4A1535]">Post to circle:</span>
                <select
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                >
                  <option value="">Public Community Feed</option>
                  {circles.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {/* Bottom row: Type selectors & Create Post button */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => handleSelectType("DISCUSSION")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeType === "DISCUSSION" && isExpanded
                  ? "bg-[#FAF1F6] text-[#5C1D4A] border border-[#EDCFDD]"
                  : "text-[#7A4C6D] hover:bg-[#FAF1F6]/60"
              }`}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Discussion</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectType("SAFETY_REPORT")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeType === "SAFETY_REPORT" && isExpanded
                  ? "bg-[#FAF1F6] text-[#5C1D4A] border border-[#EDCFDD]"
                  : "text-[#7A4C6D] hover:bg-[#FAF1F6]/60"
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Safety report</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectType("NEWS_SHARE")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeType === "NEWS_SHARE" && isExpanded
                  ? "bg-[#FAF1F6] text-[#5C1D4A] border border-[#EDCFDD]"
                  : "text-[#7A4C6D] hover:bg-[#FAF1F6]/60"
              }`}
            >
              <Newspaper className="h-3.5 w-3.5" />
              <span>Share news</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            onClick={() => {
              if (!isExpanded) setIsExpanded(true);
            }}
            className="px-5 py-2 rounded-full bg-[#5C1D4A] text-white text-xs font-semibold hover:bg-[#4A1535] transition-all shadow-xs flex items-center gap-1.5 disabled:opacity-60"
          >
            <Send className="h-3 w-3" />
            <span>{isSubmitting ? "Posting..." : "Create post"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
