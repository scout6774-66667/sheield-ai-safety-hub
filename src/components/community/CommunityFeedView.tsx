import { useState, useEffect } from "react";
import {
  Heart,
  MessageSquare,
  Bookmark,
  Share2,
  MoreVertical,
  MapPin,
  Pin,
  ShieldCheck,
  UserCheck,
  AlertTriangle,
  Trash2,
  Flag,
  ArrowRight,
  Send,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import {
  getCommunityFeed,
  togglePostSupport,
  togglePostBookmark,
  toggleFollowMember,
  getPostComments,
  createPostComment,
  moderatePostAction,
} from "@/lib/her-community.server";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

interface CommunityFeedViewProps {
  currentUser: {
    id: string;
    displayName: string;
    profileImage?: string | null;
    isModerator?: boolean;
  };
  onOpenGuidelines: () => void;
  onOpenReportModal: (targetType: "POST" | "USER", targetId: string, targetName: string) => void;
  refreshTrigger: number;
  isApproved?: boolean;
}

export function CommunityFeedView({
  currentUser,
  onOpenGuidelines,
  onOpenReportModal,
  refreshTrigger,
  isApproved = true,
}: CommunityFeedViewProps) {
  const [filter, setFilter] = useState<"ALL" | "FOLLOWING" | "NEARBY">("ALL");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pinnedPosts, setPinnedPosts] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  // Comments drawer/expansion state: Map of postId -> { isOpen: boolean, loading: boolean, comments: any[], newComment: string }
  const [commentThreads, setCommentThreads] = useState<
    Record<
      string,
      { isOpen: boolean; loading: boolean; comments: any[]; text: string; submitting: boolean }
    >
  >({});

  // Menu dropdown open state
  const [openMenuPostId, setOpenMenuPostId] = useState<string | null>(null);

  // Approximate GPS for NEARBY filter
  const [userCoords, setUserCoords] = useState<{ lat?: number; lng?: number }>({});

  useEffect(() => {
    if (filter === "NEARBY" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => setUserCoords({ lat: 22.5726, lng: 88.3639 }), // default fallback if denied
      );
    }
  }, [filter]);

  const loadFeed = async (isLoadMore = false) => {
    if (!isApproved) {
      setLoading(false);
      setLoadingMore(false);
      return;
    }

    if (isLoadMore) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      const res = await getCommunityFeed({
        data: {
          filter,
          tab: "FEED",
          userLat: userCoords.lat,
          userLng: userCoords.lng,
          cursor: isLoadMore ? nextCursor || undefined : undefined,
        },
      });

      if (res.success) {
        if (isLoadMore) {
          setPosts((prev) => [...prev, ...res.posts]);
        } else {
          setPinnedPosts(res.pinnedPosts || []);
          setPosts(res.posts || []);
        }
        setNextCursor(res.nextCursor || null);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load community feed.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    loadFeed(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, refreshTrigger, userCoords]);

  // Handle Support reaction
  const handleSupport = async (postId: string) => {
    // Optimistic UI update
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const newHasSupported = !p.hasSupported;
          return {
            ...p,
            hasSupported: newHasSupported,
            supportCount: newHasSupported ? p.supportCount + 1 : Math.max(0, p.supportCount - 1),
          };
        }
        return p;
      }),
    );

    try {
      const res = await togglePostSupport({ data: { postId } });
      if (!res.success) {
        loadFeed(false);
      }
    } catch {
      loadFeed(false);
    }
  };

  // Handle Bookmark
  const handleBookmark = async (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          return { ...p, hasSaved: !p.hasSaved };
        }
        return p;
      }),
    );

    try {
      const res = await togglePostBookmark({ data: { postId } });
      if (res.success) {
        toast.success(res.saved ? "Post saved to your bookmarks." : "Post removed from bookmarks.");
      }
    } catch {
      loadFeed(false);
    }
  };

  // Handle Follow / Unfollow
  const handleFollow = async (targetUserId: string, authorName: string) => {
    try {
      const res = await toggleFollowMember({ data: { targetUserId } });
      if (res.success) {
        toast.success(
          res.isFollowing ? `Now following ${authorName}.` : `Unfollowed ${authorName}.`,
        );
        setPosts((prev) =>
          prev.map((p) => {
            if (p.author.id === targetUserId) {
              return { ...p, isFollowingAuthor: res.isFollowing };
            }
            return p;
          }),
        );
      }
    } catch (err: any) {
      toast.error(err.message || "Could not update follow status.");
    }
    setOpenMenuPostId(null);
  };

  // Handle Comments expansion
  const toggleComments = async (postId: string) => {
    const thread = commentThreads[postId];
    if (thread?.isOpen) {
      setCommentThreads((prev) => ({
        ...prev,
        [postId]: { ...thread, isOpen: false },
      }));
      return;
    }

    setCommentThreads((prev) => ({
      ...prev,
      [postId]: { isOpen: true, loading: true, comments: [], text: "", submitting: false },
    }));

    try {
      const res = await getPostComments({ data: { postId } });
      if (res.success) {
        setCommentThreads((prev) => ({
          ...prev,
          [postId]: { ...prev[postId], loading: false, comments: res.comments },
        }));
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load comments.");
      setCommentThreads((prev) => ({
        ...prev,
        [postId]: { ...prev[postId], loading: false },
      }));
    }
  };

  // Submit comment
  const handleCommentSubmit = async (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    const thread = commentThreads[postId];
    if (!thread || !thread.text.trim()) return;

    setCommentThreads((prev) => ({
      ...prev,
      [postId]: { ...prev[postId], submitting: true },
    }));

    try {
      const res = await createPostComment({
        data: { postId, content: thread.text.trim() },
      });
      if (res.success) {
        setCommentThreads((prev) => ({
          ...prev,
          [postId]: {
            ...prev[postId],
            submitting: false,
            text: "",
            comments: [...prev[postId].comments, res.comment],
          },
        }));
        // Increment post comment count
        setPosts((prev) =>
          prev.map((p) => (p.id === postId ? { ...p, commentCount: p.commentCount + 1 } : p)),
        );
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to post comment.");
      setCommentThreads((prev) => ({
        ...prev,
        [postId]: { ...prev[postId], submitting: false },
      }));
    }
  };

  // Delete post
  const handleDeletePost = async (postId: string) => {
    if (!confirm("Are you sure you want to remove this post?")) return;
    try {
      const res = await moderatePostAction({ data: { postId, action: "DELETE" } });
      if (res && res.success) {
        toast.success("Post removed.");
        setPosts((prev) => prev.filter((p) => p.id !== postId));
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to delete post.");
    }
    setOpenMenuPostId(null);
  };

  return (
    <div className="space-y-4">
      {/* Feed Filter Pills matching image */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setFilter("ALL")}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
            filter === "ALL"
              ? "bg-[#5C1D4A] text-white shadow-xs"
              : "bg-white text-[#7A4C6D] border border-[#F1D6E2] hover:bg-[#FAF1F6]"
          }`}
        >
          All posts
        </button>

        <button
          onClick={() => setFilter("FOLLOWING")}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
            filter === "FOLLOWING"
              ? "bg-[#5C1D4A] text-white shadow-xs"
              : "bg-white text-[#7A4C6D] border border-[#F1D6E2] hover:bg-[#FAF1F6]"
          }`}
        >
          <UserCheck className="h-3.5 w-3.5" />
          Following
        </button>

        <button
          onClick={() => setFilter("NEARBY")}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
            filter === "NEARBY"
              ? "bg-[#5C1D4A] text-white shadow-xs"
              : "bg-white text-[#7A4C6D] border border-[#F1D6E2] hover:bg-[#FAF1F6]"
          }`}
        >
          <MapPin className="h-3.5 w-3.5" />
          Nearby
        </button>
      </div>

      {/* Loading state */}
      {loading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#F1D6E2] flex items-center justify-center gap-2 text-xs text-[#8B5B7D]">
          <RefreshCw className="h-4 w-4 animate-spin text-[#5C1D4A]" />
          Loading community feed...
        </div>
      ) : (
        <div className="space-y-4">
          {/* Pinned Moderator Card(s) matching reference image */}
          {pinnedPosts.map((pin) => (
            <div
              key={pin.id}
              className="bg-white rounded-3xl p-5 md:p-6 border border-[#F1D6E2] shadow-[0_2px_8px_rgba(92,29,74,0.04)] space-y-3 relative overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-full bg-[#FAF1F6] text-[#5C1D4A] flex items-center justify-center border border-[#F1D6E2]">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <span className="font-semibold text-xs text-[#4A1535]">Community Moderator</span>
                </div>

                <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAF1F6] text-[#5C1D4A] border border-[#EDCFDD] text-[11px] font-semibold">
                  <Pin className="h-3 w-3" />
                  <span>Pinned</span>
                </div>
              </div>

              {/* Title & Body */}
              <div className="space-y-1">
                {pin.title && (
                  <h4 className="font-serif text-xl font-bold text-[#4A1535]">{pin.title}</h4>
                )}
                <p className="text-xs md:text-sm text-[#5A365F] leading-relaxed">{pin.content}</p>
              </div>

              {/* Action Link */}
              <div className="pt-1">
                <button
                  onClick={onOpenGuidelines}
                  className="text-xs font-semibold text-[#5C1D4A] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Read community guidelines</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}

          {/* Static Community Safety Guidance Card */}
          {filter === "ALL" && pinnedPosts.length === 0 && (
            <div className="bg-white rounded-3xl p-5 md:p-6 border border-[#F1D6E2] shadow-[0_2px_8px_rgba(92,29,74,0.04)] space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-full bg-[#FAF1F6] text-[#5C1D4A] flex items-center justify-center border border-[#F1D6E2]">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <span className="font-semibold text-xs text-[#4A1535]">Community Guidelines</span>
                </div>

                <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAF1F6] text-[#5C1D4A] border border-[#EDCFDD] text-[11px] font-semibold">
                  <ShieldCheck className="h-3 w-3" />
                  <span>Guidelines</span>
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="font-serif text-xl font-bold text-[#4A1535]">You belong here.</h4>
                <p className="text-xs md:text-sm text-[#5A365F] leading-relaxed">
                  Be kind. Protect personal details. Report harmful content.
                </p>
              </div>

              <div className="pt-1">
                <button
                  onClick={onOpenGuidelines}
                  className="text-xs font-semibold text-[#5C1D4A] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Read community guidelines</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Feed Post List */}
          {posts.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#F1D6E2] space-y-2">
              <div className="h-12 w-12 mx-auto rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A]">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h4 className="font-serif text-lg font-bold text-[#4A1535]">No posts yet.</h4>
              <p className="text-xs text-[#8B5B7D] max-w-sm mx-auto">
                {filter === "FOLLOWING"
                  ? "You haven't followed any members yet or the members you follow haven't posted."
                  : filter === "NEARBY"
                    ? "No community updates in your immediate vicinity yet."
                    : "Be the first to share an update, safety alert, or discussion with Her Community."}
              </p>
            </div>
          ) : (
            posts.map((post) => {
              const timeAgo = formatDistanceToNow(new Date(post.createdAt), { addSuffix: true });
              const thread = commentThreads[post.id];

              return (
                <div
                  key={post.id}
                  className="bg-white rounded-3xl p-5 md:p-6 border border-[#F1D6E2] shadow-[0_2px_8px_rgba(92,29,74,0.04)] space-y-3.5 relative transition-all"
                >
                  {/* Top: Author & Category */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full overflow-hidden bg-[#FAF1F6] text-[#5C1D4A] font-bold text-xs flex items-center justify-center shrink-0 border border-[#EDCFDD]">
                        {post.author.avatarUrl ? (
                          <img
                            src={post.author.avatarUrl}
                            alt={post.author.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span>
                            {post.author.name
                              .split(" ")
                              .map((n: string) => n[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-serif font-bold text-sm text-[#4A1535]">
                            {post.author.name}
                          </span>
                          {post.author.isModerator && (
                            <span className="text-[10px] px-1.5 py-0.2 bg-[#FAF1F6] text-[#5C1D4A] border border-[#EDCFDD] rounded-full font-bold">
                              Mod
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#8B5B7D] flex items-center gap-1.5">
                          <span>Community member</span>
                          <span>•</span>
                          <span>{timeAgo}</span>
                        </div>
                      </div>
                    </div>

                    {/* Category badge top right */}
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#5C1D4A] bg-[#FAF1F6] px-3 py-1 rounded-full border border-[#EDCFDD]">
                        {post.category || "Local update"}
                      </span>

                      {/* Dropdown menu */}
                      <div className="relative">
                        <button
                          onClick={() =>
                            setOpenMenuPostId(openMenuPostId === post.id ? null : post.id)
                          }
                          className="h-7 w-7 rounded-full flex items-center justify-center text-[#8B5B7D] hover:bg-[#FAF1F6] hover:text-[#4A1535]"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>

                        {openMenuPostId === post.id && (
                          <div className="absolute right-0 top-8 z-30 w-44 bg-white rounded-2xl shadow-xl border border-[#F1D6E2] py-1.5 text-xs">
                            {!post.isOwner && (
                              <button
                                onClick={() => handleFollow(post.author.id, post.author.name)}
                                className="w-full text-left px-3.5 py-2 hover:bg-[#FAF1F6] text-[#4A1535] flex items-center gap-2"
                              >
                                <UserCheck className="h-3.5 w-3.5 text-[#5C1D4A]" />
                                <span>
                                  {post.isFollowingAuthor
                                    ? `Unfollow ${post.author.name}`
                                    : `Follow ${post.author.name}`}
                                </span>
                              </button>
                            )}

                            <button
                              onClick={() => {
                                onOpenReportModal("POST", post.id, `Post by ${post.author.name}`);
                                setOpenMenuPostId(null);
                              }}
                              className="w-full text-left px-3.5 py-2 hover:bg-[#FAF1F6] text-red-600 flex items-center gap-2"
                            >
                              <Flag className="h-3.5 w-3.5" />
                              <span>Report content</span>
                            </button>

                            {(post.isOwner || currentUser.isModerator) && (
                              <button
                                onClick={() => handleDeletePost(post.id)}
                                className="w-full text-left px-3.5 py-2 hover:bg-red-50 text-red-600 flex items-center gap-2 border-t border-[#F5E5EF] mt-1"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Delete post</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Title (for reports or shared news) */}
                  {post.title && (
                    <h4 className="font-serif font-bold text-base text-[#4A1535]">{post.title}</h4>
                  )}

                  {/* Body Content */}
                  <p className="text-xs md:text-sm text-[#4A1535] leading-relaxed whitespace-pre-wrap">
                    {post.content}
                  </p>

                  {/* Shared News Card Attachment */}
                  {post.newsUrl && (
                    <a
                      href={post.newsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-3.5 rounded-2xl bg-[#FAF5F8] border border-[#F1D6E2] hover:bg-[#FAF1F6] transition"
                    >
                      <div className="text-[10px] uppercase font-bold text-[#5C1D4A] tracking-wider mb-1">
                        Member Shared News • {post.newsSource || "External Source"}
                      </div>
                      <div className="font-semibold text-xs text-[#4A1535]">
                        {post.newsTitle || post.newsUrl}
                      </div>
                    </a>
                  )}

                  {/* Location & Verification Status Tag Pill matching reference image */}
                  {post.locationName && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FAF5F8] border border-[#EDCFDD] text-xs text-[#5C1D4A]">
                      <MapPin className="h-3.5 w-3.5 text-[#5C1D4A]" />
                      <span className="font-medium">{post.locationName}</span>
                      <span>•</span>
                      <span>Community report</span>
                      <span>•</span>
                      <span className="font-bold text-[#8B5B7D]">{post.verificationStatus}</span>
                    </div>
                  )}

                  {/* Action Bar matching image */}
                  <div className="pt-2 border-t border-[#F5E5EF] flex items-center justify-between text-xs text-[#7A4C6D]">
                    <div className="flex items-center gap-4">
                      {/* Support Button */}
                      <button
                        onClick={() => handleSupport(post.id)}
                        className={`flex items-center gap-1.5 transition-colors font-medium cursor-pointer ${
                          post.hasSupported ? "text-[#5C1D4A] font-bold" : "hover:text-[#5C1D4A]"
                        }`}
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            post.hasSupported ? "fill-[#5C1D4A] text-[#5C1D4A]" : ""
                          }`}
                        />
                        <span>Support {post.supportCount > 0 ? post.supportCount : ""}</span>
                      </button>

                      {/* Comments Button */}
                      <button
                        onClick={() => toggleComments(post.id)}
                        className="flex items-center gap-1.5 hover:text-[#5C1D4A] transition-colors font-medium cursor-pointer"
                      >
                        <MessageSquare className="h-4 w-4" />
                        <span>Comments {post.commentCount > 0 ? post.commentCount : ""}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Bookmark Button */}
                      <button
                        onClick={() => handleBookmark(post.id)}
                        className={`p-1.5 rounded-full hover:bg-[#FAF1F6] transition cursor-pointer ${
                          post.hasSaved ? "text-[#5C1D4A]" : "text-[#8B5B7D]"
                        }`}
                        title={post.hasSaved ? "Saved" : "Save post"}
                      >
                        <Bookmark className={`h-4 w-4 ${post.hasSaved ? "fill-[#5C1D4A]" : ""}`} />
                      </button>
                    </div>
                  </div>

                  {/* Expandable Comments Drawer */}
                  {thread?.isOpen && (
                    <div className="pt-3 border-t border-[#F5E5EF] space-y-3 animate-fadeIn">
                      <div className="space-y-2.5">
                        {thread.loading ? (
                          <div className="text-center py-3 text-xs text-[#8B5B7D]">
                            Loading comments...
                          </div>
                        ) : thread.comments.length === 0 ? (
                          <div className="text-center py-2 text-xs text-[#8B5B7D] italic">
                            No comments yet. Share your thoughts or support.
                          </div>
                        ) : (
                          thread.comments.map((c) => (
                            <div
                              key={c.id}
                              className="p-3 rounded-2xl bg-[#FAF5F8]/70 border border-[#F1D6E2] text-xs space-y-1"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-[#4A1535]">
                                  {c.author.name}
                                </span>
                                <span className="text-[10px] text-[#8B5B7D]">
                                  {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                                </span>
                              </div>
                              <p className="text-[#5A365F] leading-relaxed">{c.content}</p>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Add Comment Input Form */}
                      <form
                        onSubmit={(e) => handleCommentSubmit(post.id, e)}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={thread.text}
                          onChange={(e) =>
                            setCommentThreads((prev) => ({
                              ...prev,
                              [post.id]: { ...prev[post.id], text: e.target.value },
                            }))
                          }
                          placeholder="Write a supportive comment..."
                          className="flex-1 px-3.5 py-2 rounded-full border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                        />
                        <button
                          type="submit"
                          disabled={thread.submitting || !thread.text.trim()}
                          className="px-4 py-2 rounded-full bg-[#5C1D4A] text-white text-xs font-semibold hover:bg-[#4A1535] transition disabled:opacity-50"
                        >
                          Send
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              );
            })
          )}

          {/* Load More Button */}
          {nextCursor && (
            <div className="text-center pt-2">
              <button
                onClick={() => loadFeed(true)}
                disabled={loadingMore}
                className="px-6 py-2.5 rounded-full border border-[#F1D6E2] bg-white text-xs font-semibold text-[#5C1D4A] hover:bg-[#FAF1F6] transition shadow-2xs"
              >
                {loadingMore ? "Loading more posts..." : "Load more posts"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
