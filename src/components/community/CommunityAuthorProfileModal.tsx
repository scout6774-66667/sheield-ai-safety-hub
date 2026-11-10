import { useState, useEffect } from "react";
import {
  X,
  UserCheck,
  UserPlus,
  ShieldCheck,
  Calendar,
  Layers,
  Users,
  Flag,
  Ban,
  RefreshCw,
  MapPin,
  Heart,
  MessageSquare,
} from "lucide-react";
import {
  getCommunityMemberProfile,
  toggleFollowMember,
  toggleBlockMember,
} from "@/lib/her-community.server";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

interface CommunityAuthorProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUserId: string | null;
  onOpenReportModal?: (targetType: "USER", targetId: string, targetName: string) => void;
}

export function CommunityAuthorProfileModal({
  isOpen,
  onClose,
  targetUserId,
  onOpenReportModal,
}: CommunityAuthorProfileModalProps) {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [followLoading, setFollowLoading] = useState(false);
  const [blockLoading, setBlockLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !targetUserId) {
      setProfile(null);
      return;
    }

    let isMounted = true;
    setLoading(true);

    getCommunityMemberProfile({ data: { targetUserId } })
      .then((res) => {
        if (isMounted && res.success) {
          setProfile(res.profile);
        }
      })
      .catch((err) => {
        if (isMounted) {
          toast.error(err.message || "Failed to load member profile.");
          onClose();
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, targetUserId, onClose]);

  if (!isOpen || !targetUserId) return null;

  const handleToggleFollow = async () => {
    if (!profile) return;
    setFollowLoading(true);
    try {
      const res = await toggleFollowMember({ data: { targetUserId: profile.id } });
      if (res.success) {
        setProfile((prev: any) => ({
          ...prev,
          isFollowing: res.isFollowing,
          followersCount: res.isFollowing
            ? prev.followersCount + 1
            : Math.max(0, prev.followersCount - 1),
        }));
        toast.success(
          res.isFollowing
            ? `You are now following ${profile.displayName}.`
            : `Unfollowed ${profile.displayName}.`,
        );
      }
    } catch (err: any) {
      toast.error(err.message || "Could not update follow status.");
    } finally {
      setFollowLoading(false);
    }
  };

  const handleToggleBlock = async () => {
    if (!profile) return;
    const confirmMsg = profile.isBlocked
      ? `Unblock ${profile.displayName}?`
      : `Block ${profile.displayName}? You will no longer see each other's posts or messages in Her Community.`;
    if (!confirm(confirmMsg)) return;

    setBlockLoading(true);
    try {
      const res = await toggleBlockMember({ data: { targetUserId: profile.id } });
      if (res.success) {
        setProfile((prev: any) => ({
          ...prev,
          isBlocked: res.isBlocked,
        }));
        toast.success(res.message);
        if (res.isBlocked) {
          onClose();
        }
      }
    } catch (err: any) {
      toast.error(err.message || "Could not complete block action.");
    } finally {
      setBlockLoading(false);
    }
  };

  const initials = profile?.displayName
    ? profile.displayName
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "M";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Member Profile"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative max-w-lg w-full bg-white rounded-3xl shadow-2xl border border-[#F1D6E2] overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header pattern / accent banner */}
        <div className="h-24 bg-gradient-to-r from-[#5C1D4A] via-[#75265E] to-[#8C3472] p-4 flex items-start justify-between relative">
          <span className="text-[11px] font-semibold text-white/80 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-pink-200" />
            Verified Her Community Member
          </span>
          <button
            onClick={onClose}
            aria-label="Close profile"
            className="p-1.5 rounded-full bg-black/20 hover:bg-black/40 text-white transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content Body */}
        {loading || !profile ? (
          <div className="p-12 flex flex-col items-center justify-center space-y-3 text-xs text-[#7A4C6D]">
            <RefreshCw className="h-6 w-6 animate-spin text-[#5C1D4A]" />
            <span>Loading member profile...</span>
          </div>
        ) : (
          <div className="p-6 overflow-y-auto space-y-5 -mt-12">
            {/* Avatar & Action Button */}
            <div className="flex items-end justify-between gap-4">
              <div className="h-20 w-20 rounded-full border-4 border-white shadow-md overflow-hidden bg-[#FAF1F6] text-[#5C1D4A] font-bold text-xl flex items-center justify-center shrink-0">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>

              {!profile.isSelf && (
                <div className="flex items-center gap-2 mb-1">
                  <button
                    onClick={handleToggleFollow}
                    disabled={followLoading}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition shadow-2xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                      profile.isFollowing
                        ? "bg-[#FAF1F6] text-[#5C1D4A] border border-[#EDCFDD] hover:bg-[#F3E2EC]"
                        : "bg-[#5C1D4A] text-white hover:bg-[#4A1535]"
                    }`}
                  >
                    {profile.isFollowing ? (
                      <>
                        <UserCheck className="h-3.5 w-3.5" />
                        <span>Following</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Follow</span>
                      </>
                    )}
                  </button>

                  {onOpenReportModal && (
                    <button
                      onClick={() => onOpenReportModal("USER", profile.id, profile.displayName)}
                      title="Report member"
                      className="p-2 rounded-full border border-[#F1D6E2] text-[#8B5B7D] hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                    >
                      <Flag className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <button
                    onClick={handleToggleBlock}
                    disabled={blockLoading}
                    title={profile.isBlocked ? "Unblock member" : "Block member"}
                    className={`p-2 rounded-full border transition cursor-pointer ${
                      profile.isBlocked
                        ? "bg-red-600 text-white border-red-600"
                        : "border-[#F1D6E2] text-[#8B5B7D] hover:text-red-600 hover:bg-red-50"
                    }`}
                  >
                    <Ban className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Name & Bio */}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-2xl font-bold text-[#4A1535]">
                  {profile.displayName}
                </h3>
                {profile.isModerator && (
                  <span className="px-2 py-0.5 rounded-full bg-[#FAF1F6] text-[#5C1D4A] border border-[#EDCFDD] text-[10px] font-bold">
                    Moderator
                  </span>
                )}
              </div>

              {profile.bio ? (
                <p className="text-xs md:text-sm text-[#5A365F] leading-relaxed whitespace-pre-wrap">
                  {profile.bio}
                </p>
              ) : (
                <p className="text-xs text-[#8B5B7D] italic">No bio provided yet.</p>
              )}

              <div className="flex items-center gap-1.5 text-[11px] text-[#8B5B7D] pt-1">
                <Calendar className="h-3 w-3" />
                <span>
                  Member since{" "}
                  {formatDistanceToNow(new Date(profile.memberSince), { addSuffix: true })}
                </span>
              </div>
            </div>

            {/* Counts Grid */}
            <div className="grid grid-cols-3 gap-2.5 p-3 rounded-2xl bg-[#FAF1F6] border border-[#F1D6E2] text-center">
              <div>
                <span className="block font-serif text-lg font-bold text-[#4A1535]">
                  {profile.postsCount}
                </span>
                <span className="text-[10px] uppercase font-semibold text-[#8B5B7D] tracking-wide">
                  Posts
                </span>
              </div>
              <div>
                <span className="block font-serif text-lg font-bold text-[#4A1535]">
                  {profile.followersCount}
                </span>
                <span className="text-[10px] uppercase font-semibold text-[#8B5B7D] tracking-wide">
                  Followers
                </span>
              </div>
              <div>
                <span className="block font-serif text-lg font-bold text-[#4A1535]">
                  {profile.followingCount}
                </span>
                <span className="text-[10px] uppercase font-semibold text-[#8B5B7D] tracking-wide">
                  Following
                </span>
              </div>
            </div>

            {/* Public Posts Section */}
            <div className="space-y-3 pt-2 border-t border-[#F1D6E2]">
              <h4 className="font-semibold text-xs text-[#4A1535] uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-[#5C1D4A]" />
                Recent Public Posts ({profile.posts?.length || 0})
              </h4>

              {profile.posts && profile.posts.length > 0 ? (
                <div className="space-y-3">
                  {profile.posts.map((p: any) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-2xl bg-[#FAF5F8]/70 border border-[#F1D6E2] space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px] text-[#8B5B7D]">
                        <span className="font-semibold text-[#5C1D4A]">{p.category}</span>
                        <span>
                          {formatDistanceToNow(new Date(p.createdAt), { addSuffix: true })}
                        </span>
                      </div>

                      {p.title && (
                        <div className="font-serif font-bold text-sm text-[#4A1535]">{p.title}</div>
                      )}

                      <p className="text-[#4A1535] line-clamp-3 leading-relaxed">{p.content}</p>

                      {p.locationName && (
                        <div className="inline-flex items-center gap-1 text-[11px] text-[#8B5B7D]">
                          <MapPin className="h-3 w-3 text-[#5C1D4A]" />
                          <span>{p.locationName}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-4 pt-1 text-[11px] text-[#8B5B7D]">
                        <span className="flex items-center gap-1">
                          <Heart className="h-3 w-3" />
                          {p.supportCount} supports
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" />
                          {p.commentCount} comments
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#8B5B7D] italic text-center py-4">
                  No public posts published yet.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
