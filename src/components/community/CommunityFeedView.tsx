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
  AlertCircle,
  Trash2,
  Flag,
  ArrowRight,
  Send,
  RefreshCw,
  Sparkles,
  Edit2,
  Check,
  X,
  Lock,
  Globe,
  Image as ImageIcon,
} from "lucide-react";
import {
  getCommunityFeed,
  togglePostSupport,
  togglePostBookmark,
  toggleFollowMember,
  getPostComments,
  createPostComment,
  moderatePostAction,
  editCommunityPostCaption,
  editPostComment,
  deletePostComment,
} from "@/lib/her-community.server";
import { CommunityImageViewerModal } from "./CommunityImageViewerModal";
import { CommunityAuthorProfileModal } from "./CommunityAuthorProfileModal";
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
  onOpenReportModal: (
    targetType: "POST" | "COMMENT" | "MESSAGE" | "USER",
    targetId: string,
    targetName: string,
  ) => void;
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
  const [feedError, setFeedError] = useState<string | null>(null);
  const [pinnedPosts, setPinnedPosts] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  // Expanded caption state (postId -> boolean)
  const [expandedCaptions, setExpandedCaptions] = useState<Record<string, boolean>>({});

  // Inline post editing state
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editPostContent, setEditPostContent] = useState("");
  const [isSavingPostEdit, setIsSavingPostEdit] = useState(false);

  // Photo viewer modal state
  const [photoViewerState, setPhotoViewerState] = useState<{
    isOpen: boolean;
    attachments: any[];
    initialIndex: number;
    authorName: string;
  }>({
    isOpen: false,
    attachments: [],
    initialIndex: 0,
    authorName: "",
  });

  // Author profile modal state
  const [selectedAuthorId, setSelectedAuthorId] = useState<string | null>(null);

  // Comments drawer state: Map of postId -> { isOpen: boolean, loading: boolean, comments: any[], text: string, submitting: boolean, editingCommentId: string | null, editCommentText: string }
  const [commentThreads, setCommentThreads] = useState<
    Record<
      string,
      {
        isOpen: boolean;
        loading: boolean;
        comments: any[];
        text: string;
        submitting: boolean;
        editingCommentId?: string | null;
        editCommentText?: string;
      }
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
      setFeedError(null);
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
        setFeedError(null);
      }
    } catch (err: any) {
      const cleanMsg =
        err?.message && !err.message.includes("invocation") && !err.message.includes("prisma")
          ? err.message
          : "Couldn't load community posts. Please try again.";
      if (isLoadMore) {
        toast.error("Couldn't load more posts. Please try again.");
      } else {
        setFeedError(cleanMsg);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    loadFeed(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, refreshTrigger, userCoords, isApproved]);

  // Periodic background refresh for multi-user feed visibility
  useEffect(() => {
    if (!isApproved) return;
    const interval = setInterval(() => {
      loadFeed(false);
    }, 30000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, userCoords, isApproved]);

  // Handle Support reaction (Optimistic UI with clean rollback)
  const handleSupport = async (postId: string) => {
    const previousPost =
      posts.find((p) => p.id === postId) || pinnedPosts.find((p) => p.id === postId);
    if (!previousPost) return;

    const newHasSupported = !previousPost.hasSupported;
    const newCount = newHasSupported
      ? previousPost.supportCount + 1
      : Math.max(0, previousPost.supportCount - 1);

    const applyUpdate = (list: any[]) =>
      list.map((p) =>
        p.id === postId ? { ...p, hasSupported: newHasSupported, supportCount: newCount } : p,
      );
    const rollbackUpdate = (list: any[]) =>
      list.map((p) => (p.id === postId ? previousPost : p));

    setPosts(applyUpdate);
    setPinnedPosts(applyUpdate);

    try {
      const res = await togglePostSupport({ data: { postId } });
      if (!res.success) {
        setPosts(rollbackUpdate);
        setPinnedPosts(rollbackUpdate);
      }
    } catch {
      setPosts(rollbackUpdate);
      setPinnedPosts(rollbackUpdate);
    }
  };

  // Handle Bookmark
  const handleBookmark = async (postId: string) => {
    const previousPost =
      posts.find((p) => p.id === postId) || pinnedPosts.find((p) => p.id === postId);
    if (!previousPost) return;

    const applyUpdate = (list: any[]) =>
      list.map((p) => (p.id === postId ? { ...p, hasSaved: !p.hasSaved } : p));
    const rollbackUpdate = (list: any[]) =>
      list.map((p) => (p.id === postId ? previousPost : p));

    setPosts(applyUpdate);
    setPinnedPosts(applyUpdate);

    try {
      const res = await togglePostBookmark({ data: { postId } });
      if (res.success) {
        toast.success(res.saved ? "Post saved to your bookmarks." : "Post removed from bookmarks.");
      } else {
        setPosts(rollbackUpdate);
        setPinnedPosts(rollbackUpdate);
      }
    } catch {
      setPosts(rollbackUpdate);
      setPinnedPosts(rollbackUpdate);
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
        const incComment = (list: any[]) =>
          list.map((p) => (p.id === postId ? { ...p, commentCount: p.commentCount + 1 } : p));
        setPosts(incComment);
        setPinnedPosts(incComment);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to post comment.");
      setCommentThreads((prev) => ({
        ...prev,
        [postId]: { ...prev[postId], submitting: false },
      }));
    }
  };

  // Edit comment
  const handleSaveCommentEdit = async (postId: string, commentId: string, newText: string) => {
    if (!newText.trim()) return;
    try {
      const res = await editPostComment({
        data: { commentId, content: newText.trim() },
      });
      if (res.success) {
        toast.success("Comment updated.");
        setCommentThreads((prev) => ({
          ...prev,
          [postId]: {
            ...prev[postId],
            editingCommentId: null,
            comments: prev[postId].comments.map((c) =>
              c.id === commentId ? { ...c, content: res.content, editedAt: res.editedAt } : c,
            ),
          },
        }));
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update comment.");
    }
  };

  // Delete comment
  const handleDeleteComment = async (postId: string, commentId: string) => {
    if (!confirm("Are you sure you want to delete this comment?")) return;
    try {
      const res = await deletePostComment({ data: { commentId } });
      if (res.success) {
        toast.success("Comment deleted.");
        setCommentThreads((prev) => ({
          ...prev,
          [postId]: {
            ...prev[postId],
            comments: prev[postId].comments.filter((c) => c.id !== commentId),
          },
        }));
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId ? { ...p, commentCount: Math.max(0, p.commentCount - 1) } : p,
          ),
        );
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to delete comment.");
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

  // Start caption edit
  const handleStartEditPost = (post: any) => {
    setEditingPostId(post.id);
    setEditPostContent(post.content || "");
    setOpenMenuPostId(null);
  };

  // Save caption edit
  const handleSavePostEdit = async (postId: string) => {
    setIsSavingPostEdit(true);
    try {
      const res = await editCommunityPostCaption({
        data: { postId, caption: editPostContent.trim() },
      });
      if (res.success) {
        toast.success("Caption updated successfully.");
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId ? { ...p, content: res.content, editedAt: res.editedAt } : p,
          ),
        );
        setEditingPostId(null);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update post caption.");
    } finally {
      setIsSavingPostEdit(false);
    }
  };

  // Render Post Attachments Grid
  const renderAttachmentsGrid = (attachments: any[], authorName: string) => {
    if (!attachments || attachments.length === 0) return null;

    const count = attachments.length;

    const openViewer = (index: number) => {
      setPhotoViewerState({
        isOpen: true,
        attachments,
        initialIndex: index,
        authorName,
      });
    };

    if (count === 1) {
      return (
        <div
          onClick={() => openViewer(0)}
          className="rounded-2xl overflow-hidden border border-[#F1D6E2] max-h-96 w-full bg-black/5 cursor-pointer hover:opacity-95 transition"
        >
          <img
            src={attachments[0].url}
            alt={attachments[0].altText || "Community post image"}
            className="w-full h-full object-cover max-h-96"
          />
        </div>
      );
    }

    if (count === 2) {
      return (
        <div className="grid grid-cols-2 gap-2 rounded-2xl overflow-hidden">
          {attachments.map((att, idx) => (
            <div
              key={att.id || idx}
              onClick={() => openViewer(idx)}
              className="h-56 overflow-hidden border border-[#F1D6E2] bg-black/5 cursor-pointer hover:opacity-95 transition rounded-xl"
            >
              <img
                src={att.url}
                alt={att.altText || `Photo ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      );
    }

    if (count === 3) {
      return (
        <div className="grid grid-cols-3 gap-2 rounded-2xl overflow-hidden h-64">
          <div
            onClick={() => openViewer(0)}
            className="col-span-2 h-full overflow-hidden border border-[#F1D6E2] bg-black/5 cursor-pointer hover:opacity-95 transition rounded-xl"
          >
            <img
              src={attachments[0].url}
              alt={attachments[0].altText || "Photo 1"}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="col-span-1 flex flex-col gap-2 h-full">
            {attachments.slice(1, 3).map((att, idx) => (
              <div
                key={att.id || idx + 1}
                onClick={() => openViewer(idx + 1)}
                className="h-[calc(50%-4px)] overflow-hidden border border-[#F1D6E2] bg-black/5 cursor-pointer hover:opacity-95 transition rounded-xl"
              >
                <img
                  src={att.url}
                  alt={att.altText || `Photo ${idx + 2}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (count === 4) {
      return (
        <div className="grid grid-cols-2 gap-2 rounded-2xl overflow-hidden h-72">
          {attachments.map((att, idx) => (
            <div
              key={att.id || idx}
              onClick={() => openViewer(idx)}
              className="h-34 overflow-hidden border border-[#F1D6E2] bg-black/5 cursor-pointer hover:opacity-95 transition rounded-xl"
            >
              <img
                src={att.url}
                alt={att.altText || `Photo ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      );
    }

    // 5 photos
    return (
      <div className="space-y-2 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-2 gap-2 h-44">
          {attachments.slice(0, 2).map((att, idx) => (
            <div
              key={att.id || idx}
              onClick={() => openViewer(idx)}
              className="h-full overflow-hidden border border-[#F1D6E2] bg-black/5 cursor-pointer hover:opacity-95 transition rounded-xl"
            >
              <img
                src={att.url}
                alt={att.altText || `Photo ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2 h-36">
          {attachments.slice(2, 5).map((att, idx) => (
            <div
              key={att.id || idx + 2}
              onClick={() => openViewer(idx + 2)}
              className="h-full overflow-hidden border border-[#F1D6E2] bg-black/5 cursor-pointer hover:opacity-95 transition rounded-xl"
            >
              <img
                src={att.url}
                alt={att.altText || `Photo ${idx + 3}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Feed Filter Pills matching image */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setFilter("ALL")}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            filter === "ALL"
              ? "bg-[#5C1D4A] text-white shadow-xs"
              : "bg-white text-[#7A4C6D] border border-[#F1D6E2] hover:bg-[#FAF1F6]"
          }`}
        >
          All posts
        </button>

        <button
          onClick={() => setFilter("FOLLOWING")}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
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
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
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
      ) : feedError ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-[#F1D6E2] space-y-3 shadow-2xs">
          <div className="h-12 w-12 rounded-full bg-[#FAF1F6] text-[#5C1D4A] flex items-center justify-center mx-auto">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h3 className="font-serif text-lg font-bold text-[#4A1535]">
            Couldn't load community posts
          </h3>
          <p className="text-xs text-[#7A4C6D] max-w-sm mx-auto">{feedError}</p>
          <div className="pt-2">
            <button
              onClick={() => loadFeed(false)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#5C1D4A] text-white text-xs font-semibold hover:bg-[#4A1535] transition shadow-xs cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try again
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Pinned Moderator Card(s) */}
          {pinnedPosts.map((pin) => (
            <div
              key={pin.id}
              className="bg-white rounded-3xl p-5 md:p-6 border border-[#F1D6E2] shadow-[0_2px_8px_rgba(92,29,74,0.04)] space-y-3 relative overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div
                  onClick={() => setSelectedAuthorId(pin.author?.id)}
                  className="flex items-center gap-2.5 cursor-pointer hover:opacity-80 transition"
                >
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

              {/* Attachments if any */}
              {pin.attachments &&
                pin.attachments.length > 0 &&
                renderAttachmentsGrid(pin.attachments, "Community Moderator")}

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

          {/* Empty State */}
          {posts.length === 0 && pinnedPosts.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#F1D6E2] space-y-3 shadow-2xs">
              <div className="h-12 w-12 rounded-full bg-[#FAF1F6] text-[#5C1D4A] flex items-center justify-center mx-auto">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-[#4A1535]">No Posts Yet</h3>
              <p className="text-xs text-[#7A4C6D] max-w-sm mx-auto">
                {filter === "FOLLOWING"
                  ? "You are not following anyone yet, or members you follow haven't posted."
                  : filter === "NEARBY"
                    ? "No safety posts or discussions tagged near your approximate location."
                    : "Be the first to share an update, safety alert, or discussion with Her Community."}
              </p>
            </div>
          ) : (
            posts.map((post) => {
              const timeAgo = formatDistanceToNow(new Date(post.createdAt), { addSuffix: true });
              const thread = commentThreads[post.id];
              const isEditing = editingPostId === post.id;
              const isLongCaption = post.content && post.content.length > 300;
              const isExpanded = expandedCaptions[post.id];

              return (
                <div
                  key={post.id}
                  className="bg-white rounded-3xl p-5 md:p-6 border border-[#F1D6E2] shadow-[0_2px_8px_rgba(92,29,74,0.04)] space-y-3.5 relative transition-all"
                >
                  {/* Top: Author & Category */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        onClick={() => setSelectedAuthorId(post.author.id)}
                        className="h-10 w-10 rounded-full overflow-hidden bg-[#FAF1F6] text-[#5C1D4A] font-bold text-xs flex items-center justify-center shrink-0 border border-[#EDCFDD] cursor-pointer hover:opacity-85 transition"
                      >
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
                          <button
                            onClick={() => setSelectedAuthorId(post.author.id)}
                            className="font-serif font-bold text-sm text-[#4A1535] hover:text-[#5C1D4A] transition cursor-pointer text-left"
                          >
                            {post.author.name}
                          </button>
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
                          {post.editedAt && (
                            <>
                              <span>•</span>
                              <span className="italic text-[10px] text-[#8B5B7D]">(edited)</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Category & Dropdown Menu */}
                    <div className="flex items-center gap-2">
                      {post.group ? (
                        <span className="text-[11px] font-semibold text-[#5C1D4A] bg-[#FAF1F6] px-2.5 py-0.5 rounded-full border border-[#EDCFDD] flex items-center gap-1">
                          <Lock className="h-3 w-3" />
                          <span>{post.group.name}</span>
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-[#5C1D4A] bg-[#FAF1F6] px-3 py-1 rounded-full border border-[#EDCFDD]">
                          {post.category || "Local update"}
                        </span>
                      )}

                      {/* Dropdown menu */}
                      <div className="relative">
                        <button
                          onClick={() =>
                            setOpenMenuPostId(openMenuPostId === post.id ? null : post.id)
                          }
                          aria-label="Post options"
                          className="h-7 w-7 rounded-full flex items-center justify-center text-[#8B5B7D] hover:bg-[#FAF1F6] hover:text-[#4A1535] cursor-pointer"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>

                        {openMenuPostId === post.id && (
                          <div className="absolute right-0 top-8 z-30 w-48 bg-white rounded-2xl shadow-xl border border-[#F1D6E2] py-1.5 text-xs">
                            {!post.isOwner && (
                              <button
                                onClick={() => handleFollow(post.author.id, post.author.name)}
                                className="w-full text-left px-3.5 py-2 hover:bg-[#FAF1F6] text-[#4A1535] flex items-center gap-2 cursor-pointer"
                              >
                                <UserCheck className="h-3.5 w-3.5 text-[#5C1D4A]" />
                                <span>
                                  {post.isFollowingAuthor
                                    ? `Unfollow ${post.author.name}`
                                    : `Follow ${post.author.name}`}
                                </span>
                              </button>
                            )}

                            {(post.isOwner || currentUser.isModerator) && (
                              <button
                                onClick={() => handleStartEditPost(post)}
                                className="w-full text-left px-3.5 py-2 hover:bg-[#FAF1F6] text-[#4A1535] flex items-center gap-2 cursor-pointer"
                              >
                                <Edit2 className="h-3.5 w-3.5 text-[#5C1D4A]" />
                                <span>Edit caption</span>
                              </button>
                            )}

                            <button
                              onClick={() => {
                                onOpenReportModal("POST", post.id, `Post by ${post.author.name}`);
                                setOpenMenuPostId(null);
                              }}
                              className="w-full text-left px-3.5 py-2 hover:bg-[#FAF1F6] text-red-600 flex items-center gap-2 cursor-pointer"
                            >
                              <Flag className="h-3.5 w-3.5" />
                              <span>Report content</span>
                            </button>

                            {(post.isOwner || currentUser.isModerator) && (
                              <button
                                onClick={() => handleDeletePost(post.id)}
                                className="w-full text-left px-3.5 py-2 hover:bg-red-50 text-red-600 flex items-center gap-2 border-t border-[#F5E5EF] mt-1 cursor-pointer"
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

                  {/* Body Content or Editing Form */}
                  {isEditing ? (
                    <div className="space-y-2 p-3 bg-[#FAF5F8] rounded-2xl border border-[#F1D6E2]">
                      <textarea
                        value={editPostContent}
                        onChange={(e) => setEditPostContent(e.target.value)}
                        rows={3}
                        className="w-full p-2.5 rounded-xl border border-[#F1D6E2] bg-white text-xs md:text-sm text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingPostId(null)}
                          className="px-3 py-1 text-xs text-[#7A4C6D] hover:text-[#4A1535] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={isSavingPostEdit}
                          onClick={() => handleSavePostEdit(post.id)}
                          className="px-4 py-1.5 rounded-full bg-[#5C1D4A] text-white text-xs font-semibold hover:bg-[#4A1535] transition disabled:opacity-50 cursor-pointer"
                        >
                          {isSavingPostEdit ? "Saving..." : "Save"}
                        </button>
                      </div>
                    </div>
                  ) : post.content ? (
                    <div>
                      <p className="text-xs md:text-sm text-[#4A1535] leading-relaxed whitespace-pre-wrap">
                        {isLongCaption && !isExpanded
                          ? post.content.slice(0, 300) + "..."
                          : post.content}
                      </p>
                      {isLongCaption && (
                        <button
                          onClick={() =>
                            setExpandedCaptions((prev) => ({ ...prev, [post.id]: !isExpanded }))
                          }
                          className="text-xs font-semibold text-[#5C1D4A] hover:underline mt-1 cursor-pointer"
                        >
                          {isExpanded ? "Show less" : "Read more"}
                        </button>
                      )}
                    </div>
                  ) : null}

                  {/* Photo Attachments Gallery */}
                  {post.attachments &&
                    post.attachments.length > 0 &&
                    renderAttachmentsGrid(post.attachments, post.author.name)}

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

                  {/* Location & Verification Status Tag Pill */}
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
                          thread.comments.map((c) => {
                            const isCommentAuthor = c.isOwner || c.author.id === currentUser.id;
                            const isEditingComment = thread.editingCommentId === c.id;

                            return (
                              <div
                                key={c.id}
                                className="p-3 rounded-2xl bg-[#FAF5F8]/70 border border-[#F1D6E2] text-xs space-y-1.5"
                              >
                                <div className="flex items-center justify-between">
                                  <div
                                    onClick={() => setSelectedAuthorId(c.author.id)}
                                    className="flex items-center gap-1.5 cursor-pointer hover:opacity-85"
                                  >
                                    <span className="font-semibold text-[#4A1535]">
                                      {c.author.name}
                                    </span>
                                    <span className="text-[10px] text-[#8B5B7D]">
                                      {formatDistanceToNow(new Date(c.createdAt), {
                                        addSuffix: true,
                                      })}
                                    </span>
                                    {c.editedAt && (
                                      <span className="text-[10px] italic text-[#8B5B7D]">
                                        (edited)
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-1">
                                    {isCommentAuthor && !isEditingComment && (
                                      <button
                                        onClick={() =>
                                          setCommentThreads((prev) => ({
                                            ...prev,
                                            [post.id]: {
                                              ...prev[post.id],
                                              editingCommentId: c.id,
                                              editCommentText: c.content,
                                            },
                                          }))
                                        }
                                        title="Edit comment"
                                        className="p-1 text-[#8B5B7D] hover:text-[#5C1D4A] cursor-pointer"
                                      >
                                        <Edit2 className="h-3 w-3" />
                                      </button>
                                    )}

                                    {(isCommentAuthor ||
                                      post.isOwner ||
                                      currentUser.isModerator) && (
                                      <button
                                        onClick={() => handleDeleteComment(post.id, c.id)}
                                        title="Delete comment"
                                        className="p-1 text-[#8B5B7D] hover:text-red-600 cursor-pointer"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </button>
                                    )}
                                  </div>
                                </div>

                                {isEditingComment ? (
                                  <div className="space-y-1.5 pt-1">
                                    <input
                                      type="text"
                                      value={thread.editCommentText || ""}
                                      onChange={(e) =>
                                        setCommentThreads((prev) => ({
                                          ...prev,
                                          [post.id]: {
                                            ...prev[post.id],
                                            editCommentText: e.target.value,
                                          },
                                        }))
                                      }
                                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                                    />
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setCommentThreads((prev) => ({
                                            ...prev,
                                            [post.id]: {
                                              ...prev[post.id],
                                              editingCommentId: null,
                                            },
                                          }))
                                        }
                                        className="px-2 py-0.5 text-[11px] text-[#7A4C6D] hover:text-[#4A1535] cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleSaveCommentEdit(
                                            post.id,
                                            c.id,
                                            thread.editCommentText || "",
                                          )
                                        }
                                        className="px-3 py-0.5 rounded-full bg-[#5C1D4A] text-white text-[11px] font-semibold hover:bg-[#4A1535] cursor-pointer"
                                      >
                                        Save
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="text-[#5A365F] leading-relaxed whitespace-pre-wrap">
                                    {c.content}
                                  </p>
                                )}
                              </div>
                            );
                          })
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
                          className="px-4 py-2 rounded-full bg-[#5C1D4A] text-white text-xs font-semibold hover:bg-[#4A1535] transition disabled:opacity-50 cursor-pointer"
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
                className="px-6 py-2.5 rounded-full border border-[#F1D6E2] bg-white text-xs font-semibold text-[#5C1D4A] hover:bg-[#FAF1F6] transition shadow-2xs cursor-pointer"
              >
                {loadingMore ? "Loading more posts..." : "Load more posts"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Lightbox Photo Viewer Modal */}
      <CommunityImageViewerModal
        isOpen={photoViewerState.isOpen}
        onClose={() => setPhotoViewerState((prev) => ({ ...prev, isOpen: false }))}
        attachments={photoViewerState.attachments}
        initialIndex={photoViewerState.initialIndex}
        postAuthorName={photoViewerState.authorName}
      />

      {/* Author Profile Modal */}
      <CommunityAuthorProfileModal
        isOpen={Boolean(selectedAuthorId)}
        onClose={() => setSelectedAuthorId(null)}
        targetUserId={selectedAuthorId}
        onOpenReportModal={(type, id, name) => onOpenReportModal(type, id, name)}
      />
    </div>
  );
}
