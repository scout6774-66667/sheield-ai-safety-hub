import { useState } from "react";
import { Users, Plus, Check, LogOut, Sparkles, X } from "lucide-react";
import { createCommunityCircle, toggleCircleMembership } from "@/lib/her-community.server";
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

interface CommunityGroupsViewProps {
  circles: CircleItem[];
  loading: boolean;
  onCircleUpdated: () => void;
  onOpenChat: (circleId: string) => void;
  isApproved: boolean;
}

export function CommunityGroupsView({
  circles,
  loading,
  onCircleUpdated,
  onOpenChat,
  isApproved,
}: CommunityGroupsViewProps) {
  const [filter, setFilter] = useState<"MY" | "ALL">("MY");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const displayedCircles = filter === "MY" ? circles.filter((c) => c.isMember) : circles;

  const handleToggleJoin = async (circleId: string) => {
    try {
      const res = await toggleCircleMembership({ data: { groupId: circleId } });
      if (res.success) {
        toast.success(res.isMember ? "Joined circle!" : "Left circle.");
        onCircleUpdated();
      }
    } catch (err: any) {
      toast.error(err.message || "Could not update circle membership.");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 3) {
      toast.error("Group name must be at least 3 characters.");
      return;
    }
    if (!description.trim() || description.trim().length < 10) {
      toast.error("Please provide a description of at least 10 characters.");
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

  return (
    <div className="space-y-4">
      {/* Top Filter & Create Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter("MY")}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filter === "MY"
                ? "bg-[#5C1D4A] text-white shadow-xs"
                : "bg-white text-[#7A4C6D] border border-[#F1D6E2] hover:bg-[#FAF1F6]"
            }`}
          >
            My Circles ({circles.filter((c) => c.isMember).length})
          </button>
          <button
            onClick={() => setFilter("ALL")}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filter === "ALL"
                ? "bg-[#5C1D4A] text-white shadow-xs"
                : "bg-white text-[#7A4C6D] border border-[#F1D6E2] hover:bg-[#FAF1F6]"
            }`}
          >
            Explore All Circles ({circles.length})
          </button>
        </div>

        {isApproved && (
          <button
            onClick={() => setIsCreateOpen(!isCreateOpen)}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border border-[#F1D6E2] text-xs font-semibold text-[#5C1D4A] hover:bg-[#FAF1F6] shadow-2xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create circle</span>
          </button>
        )}
      </div>

      {/* Inline Create Form */}
      {isCreateOpen && (
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-3xl p-5 border border-[#F1D6E2] shadow-xs space-y-3 text-xs animate-fadeIn"
        >
          <div className="flex items-center justify-between font-serif font-bold text-sm text-[#4A1535]">
            <span>Start a New Women's Circle</span>
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="text-[#8B5B7D] hover:text-[#4A1535]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Circle name (e.g. South Kolkata Commuters / Student Safety Circle)"
            className="w-full px-3.5 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
            required
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the objective and guidelines of this circle..."
            rows={2}
            className="w-full px-3.5 py-2 rounded-xl border border-[#F1D6E2] text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
            required
          />
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="px-4 py-1.5 rounded-full text-[#7A4C6D] hover:bg-[#FAF1F6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-1.5 rounded-full bg-[#5C1D4A] text-white font-semibold hover:bg-[#4A1535] transition disabled:opacity-50"
            >
              {isSubmitting ? "Creating..." : "Create Circle"}
            </button>
          </div>
        </form>
      )}

      {/* Grid of Circles */}
      {loading ? (
        <div className="bg-white rounded-3xl p-12 text-center text-xs text-[#8B5B7D] border border-[#F1D6E2]">
          Loading circles...
        </div>
      ) : displayedCircles.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center text-xs text-[#8B5B7D] border border-[#F1D6E2] space-y-2">
          <div className="h-12 w-12 mx-auto rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A]">
            <Users className="h-6 w-6" />
          </div>
          <h4 className="font-serif text-lg font-bold text-[#4A1535]">
            {filter === "MY" ? "You haven't joined any circles yet." : "No circles available."}
          </h4>
          <p className="text-[11px] max-w-sm mx-auto">
            {filter === "MY"
              ? "Explore circles to connect with local women, commuters, and university peers."
              : "Be the first to create a circle for your neighborhood or daily route."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayedCircles.map((circle) => {
            const initial = circle.name.charAt(0).toUpperCase();

            return (
              <div
                key={circle.id}
                className="bg-white rounded-3xl p-5 border border-[#F1D6E2] shadow-[0_2px_8px_rgba(92,29,74,0.04)] flex flex-col justify-between space-y-3.5 hover:border-[#5C1D4A]/30 transition"
              >
                <div className="flex items-start gap-3.5">
                  <div className="h-12 w-12 rounded-2xl overflow-hidden bg-[#FAF1F6] text-[#5C1D4A] font-serif font-bold text-lg flex items-center justify-center shrink-0 border border-[#EDCFDD]">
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

                  <div className="min-w-0 flex-1">
                    <h4 className="font-serif font-bold text-sm md:text-base text-[#4A1535]">
                      {circle.name}
                    </h4>
                    <span className="text-[11px] font-semibold text-[#8B5B7D] block">
                      {circle.memberCount} member{circle.memberCount === 1 ? "" : "s"}
                    </span>
                    <p className="text-xs text-[#5A365F] mt-1 line-clamp-2 leading-relaxed">
                      {circle.description}
                    </p>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-2 border-t border-[#F5E5EF] flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleToggleJoin(circle.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                      circle.isMember
                        ? "bg-[#FAF1F6] text-[#5C1D4A] hover:bg-red-50 hover:text-red-600 border border-[#EDCFDD]"
                        : "bg-[#5C1D4A] text-white hover:bg-[#4A1535]"
                    }`}
                  >
                    {circle.isMember ? "Joined" : "Join Circle"}
                  </button>

                  {circle.isMember && (
                    <button
                      onClick={() => onOpenChat(circle.id)}
                      className="px-4 py-1.5 rounded-full border border-[#F1D6E2] text-xs font-semibold text-[#5C1D4A] hover:bg-[#FAF1F6] transition"
                    >
                      Open Chat
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
