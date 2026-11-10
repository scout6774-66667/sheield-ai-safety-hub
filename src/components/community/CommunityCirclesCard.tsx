import { useState } from "react";
import { Users, Plus, ChevronRight, Lock, Clock, Shield, X } from "lucide-react";
import { createCommunityCircle } from "@/lib/her-community.server";
import { toast } from "sonner";

interface CircleItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl?: string | null;
  memberCount: number;
  isMember: boolean;
  unreadCount: number;
}

interface CommunityCirclesCardProps {
  circles: CircleItem[];
  loading: boolean;
  error?: string | null;
  onRetry?: () => void;
  onSelectCircle: (circleId: string) => void;
  onCircleUpdated: () => void;
  isApproved: boolean;
  membershipStatus?: string;
  onRequestMembership?: () => void;
}

export function CommunityCirclesCard({
  circles,
  loading,
  error,
  onRetry,
  onSelectCircle,
  onCircleUpdated,
  isApproved,
  membershipStatus = "NOT_APPLIED",
  onRequestMembership,
}: CommunityCirclesCardProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 3) {
      toast.error("Please enter a group name (at least 3 characters).");
      return;
    }
    if (!description.trim() || description.trim().length < 10) {
      toast.error("Please describe the circle's purpose (at least 10 characters).");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createCommunityCircle({
        data: { name: name.trim(), description: description.trim() },
      });
      if (res.success) {
        toast.success(`Circle "${name}" created!`);
        setName("");
        setDescription("");
        setIsCreateOpen(false);
        onCircleUpdated();
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to create circle.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatMemberCount = (count: number) => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K members`;
    }
    return `${count} member${count === 1 ? "" : "s"}`;
  };

  const joinedCircles = circles.filter((c) => c.isMember);

  return (
    <div className="bg-white rounded-3xl p-5 border border-[#F1D6E2] shadow-[0_2px_8px_rgba(92,29,74,0.04)] space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-xl font-bold text-[#4A1535]">Your circles</h3>
        {isApproved && (
          <button
            onClick={() => setIsCreateOpen(!isCreateOpen)}
            className="h-7 w-7 rounded-full bg-[#FAF1F6] text-[#5C1D4A] hover:bg-[#F5E5EF] flex items-center justify-center transition-colors cursor-pointer"
            title="Create Circle"
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Restricted State: When not approved */}
      {!isApproved ? (
        <div className="py-6 px-3 text-center space-y-2">
          {membershipStatus === "PENDING" ? (
            <>
              <div className="h-10 w-10 mx-auto rounded-full bg-[#FEF4E8] text-amber-600 flex items-center justify-center">
                <Clock className="h-5 w-5 animate-pulse" />
              </div>
              <h4 className="font-serif font-bold text-xs text-[#4A1535]">Review in Progress</h4>
              <p className="text-[11px] text-[#7A4C6D] leading-relaxed">
                Circles and member lists unlock once your application is reviewed.
              </p>
            </>
          ) : (
            <>
              <div className="h-10 w-10 mx-auto rounded-full bg-[#FAF1F6] text-[#5C1D4A] flex items-center justify-center">
                <Lock className="h-5 w-5" />
              </div>
              <h4 className="font-serif font-bold text-xs text-[#4A1535]">
                Private Member Circles
              </h4>
              <p className="text-[11px] text-[#7A4C6D] leading-relaxed">
                Campus, commute, and local circles are private to approved members.
              </p>
              {onRequestMembership && (
                <div className="pt-2">
                  <button
                    onClick={onRequestMembership}
                    className="px-4 py-1.5 rounded-full bg-[#5C1D4A] text-white text-[11px] font-semibold hover:bg-[#4A1535] transition cursor-pointer"
                  >
                    Apply for Access
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <>
          {/* Create Modal / Form Inline */}
          {isCreateOpen && (
            <form
              onSubmit={handleCreate}
              className="p-3.5 rounded-2xl bg-[#FAF1F6] border border-[#F1D6E2] space-y-2.5 text-xs animate-fadeIn"
            >
              <div className="flex items-center justify-between font-semibold text-[#4A1535]">
                <span>Create a New Circle</span>
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="text-[#8B5B7D] hover:text-[#4A1535] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Circle name (e.g. Metro Commuters)"
                className="w-full px-3 py-1.5 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                required
              />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Purpose (e.g. Daily travel coordination and updates)..."
                rows={2}
                className="w-full px-3 py-1.5 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                required
              />
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-3 py-1 rounded-full text-[#7A4C6D] hover:bg-white/50 text-[11px] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-1 rounded-full bg-[#5C1D4A] text-white text-[11px] font-semibold hover:bg-[#4A1535] transition disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? "Creating..." : "Create"}
                </button>
              </div>
            </form>
          )}

          {/* Circle Items List */}
          <div className="space-y-2">
            {loading ? (
              <div className="py-6 text-center text-xs text-[#8B5B7D]">Loading circles...</div>
            ) : error ? (
              <div className="py-6 text-center text-xs text-[#8B5B7D] space-y-2">
                <p className="font-semibold text-[#4A1535]">{error}</p>
                {onRetry && (
                  <button
                    onClick={onRetry}
                    className="px-3.5 py-1 rounded-full bg-[#5C1D4A] text-white text-[11px] font-semibold hover:bg-[#4A1535] transition cursor-pointer"
                  >
                    Try again
                  </button>
                )}
              </div>
            ) : circles.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#8B5B7D] space-y-1.5">
                <div className="h-9 w-9 mx-auto rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A]">
                  <Users className="h-4 w-4" />
                </div>
                <p className="font-semibold text-[#4A1535]">No circles exist yet.</p>
                <p className="text-[11px]">
                  Start the first circle for your neighborhood or daily commute.
                </p>
                <button
                  onClick={() => setIsCreateOpen(true)}
                  className="mt-1 px-3.5 py-1 rounded-full bg-[#5C1D4A] text-white text-[11px] font-semibold hover:bg-[#4A1535] transition cursor-pointer"
                >
                  Create Circle
                </button>
              </div>
            ) : (
              circles.map((circle) => {
                const initial = circle.name.charAt(0).toUpperCase();

                return (
                  <div
                    key={circle.id}
                    onClick={() => onSelectCircle(circle.id)}
                    className="group flex items-center justify-between p-2.5 rounded-2xl hover:bg-[#FAF1F6]/70 transition-all cursor-pointer border border-transparent hover:border-[#F1D6E2]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-10 w-10 rounded-full overflow-hidden bg-[#FAF1F6] text-[#5C1D4A] font-serif font-bold text-base flex items-center justify-center shrink-0 border border-[#EDCFDD]">
                        {circle.imageUrl ? (
                          <img
                            src={circle.imageUrl}
                            alt={circle.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span>{initial}</span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <h4 className="font-serif font-bold text-xs md:text-sm text-[#4A1535] truncate group-hover:text-[#5C1D4A]">
                          {circle.name}
                        </h4>
                        <span className="text-[11px] text-[#8B5B7D] block truncate">
                          {formatMemberCount(circle.memberCount)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {circle.unreadCount > 0 && (
                        <span className="h-5 min-w-[20px] px-1.5 rounded-full bg-[#5C1D4A] text-white text-[11px] font-bold flex items-center justify-center">
                          {circle.unreadCount}
                        </span>
                      )}
                      <ChevronRight className="h-4 w-4 text-[#8B5B7D] group-hover:text-[#5C1D4A] transition-colors" />
                    </div>
                  </div>
                );
              })
            )}

            {/* Informative message if circles exist but user has joined none */}
            {!loading && circles.length > 0 && joinedCircles.length === 0 && (
              <div className="pt-2 text-center text-[11px] text-[#8B5B7D] italic">
                You haven't joined any circles yet. Click a circle to view and join.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
