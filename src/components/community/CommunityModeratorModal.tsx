import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ShieldCheck, UserCheck, UserX, Clock, X, Check, RefreshCw } from "lucide-react";
import { listCommunityApplications, reviewCommunityApplication } from "@/lib/her-community.server";
import { toast } from "sonner";

interface CommunityModeratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplicationReviewed?: () => void;
}

export function CommunityModeratorModal({
  isOpen,
  onClose,
  onApplicationReviewed,
}: CommunityModeratorModalProps) {
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState<any[]>([]);
  const [filterStatus, setFilterStatus] = useState<
    "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED" | "ALL"
  >("PENDING");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await listCommunityApplications({ data: { status: filterStatus } });
      if (res.success) {
        setApplications(res.applications);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchApplications();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, filterStatus]);

  if (!isOpen) return null;

  const handleDecision = async (
    targetUserId: string,
    decision: "APPROVED" | "REJECTED" | "SUSPENDED",
  ) => {
    setActionLoadingId(targetUserId);
    try {
      const res = await reviewCommunityApplication({
        data: { targetUserId, decision },
      });
      if (res.success) {
        toast.success(`Application marked as ${decision.toLowerCase()}.`);
        setApplications((prev) => prev.filter((a) => a.user_id !== targetUserId));
        if (onApplicationReviewed) onApplicationReviewed();
      }
    } catch (err: any) {
      toast.error(err.message || "Could not update application.");
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-3xl bg-white rounded-3xl p-6 md:p-8 shadow-2xl border border-[#F1D6E2] max-h-[90vh] flex flex-col z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#F5E5EF]">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#4A1535]">Moderation Queue</h3>
                <p className="text-xs text-[#8B5B7D]">
                  Review Her Community access applications and manage trust
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="h-8 w-8 rounded-full flex items-center justify-center text-[#8B5B7D] hover:bg-[#FAF1F6] hover:text-[#4A1535] transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Filter status tabs */}
          <div className="flex items-center gap-2 pt-4 pb-2 border-b border-[#F5E5EF]">
            {(["PENDING", "APPROVED", "REJECTED", "SUSPENDED", "ALL"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  filterStatus === s
                    ? "bg-[#5C1D4A] text-white shadow-xs"
                    : "bg-[#FAF1F6] text-[#7A4C6D] hover:bg-[#F5E5EF]"
                }`}
              >
                {s === "ALL" ? "All Applications" : s.charAt(0) + s.slice(1).toLowerCase()}
              </button>
            ))}
            <button
              onClick={fetchApplications}
              className="ml-auto p-1.5 rounded-full text-[#8B5B7D] hover:bg-[#FAF1F6]"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>

          {/* List */}
          <div className="overflow-y-auto py-4 space-y-3.5 pr-1 flex-1">
            {loading ? (
              <div className="py-12 text-center text-xs text-[#8B5B7D] flex items-center justify-center gap-2">
                <RefreshCw className="h-4 w-4 animate-spin text-[#5C1D4A]" />
                Loading applications...
              </div>
            ) : applications.length === 0 ? (
              <div className="py-12 text-center">
                <div className="h-12 w-12 mx-auto rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A] mb-2">
                  <UserCheck className="h-6 w-6" />
                </div>
                <h4 className="font-serif text-lg font-bold text-[#4A1535]">
                  No applications found
                </h4>
                <p className="text-xs text-[#8B5B7D] mt-1">
                  {filterStatus === "PENDING"
                    ? "All membership applications have been reviewed."
                    : `No applications with status "${filterStatus.toLowerCase()}".`}
                </p>
              </div>
            ) : (
              applications.map((app) => (
                <div
                  key={app.id}
                  className="p-4 rounded-2xl bg-[#FAF1F6]/50 border border-[#F1D6E2] space-y-2.5 transition hover:bg-[#FAF1F6]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-bold text-sm text-[#4A1535]">
                          {app.display_name}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                            app.status === "APPROVED"
                              ? "bg-emerald-100 text-emerald-800"
                              : app.status === "PENDING"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-red-100 text-red-800"
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#8B5B7D] block mt-0.5">
                        City: {app.user?.address_city || "Not specified"} • Submitted:{" "}
                        {new Date(app.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {app.status !== "APPROVED" && (
                        <button
                          onClick={() => handleDecision(app.user_id, "APPROVED")}
                          disabled={actionLoadingId === app.user_id}
                          className="px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition disabled:opacity-50 flex items-center gap-1"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Approve
                        </button>
                      )}
                      {app.status !== "REJECTED" && (
                        <button
                          onClick={() => handleDecision(app.user_id, "REJECTED")}
                          disabled={actionLoadingId === app.user_id}
                          className="px-3 py-1.5 rounded-full bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 transition disabled:opacity-50 flex items-center gap-1"
                        >
                          <UserX className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      )}
                      {app.status !== "SUSPENDED" && (
                        <button
                          onClick={() => handleDecision(app.user_id, "SUSPENDED")}
                          disabled={actionLoadingId === app.user_id}
                          className="px-3 py-1.5 rounded-full border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition disabled:opacity-50"
                        >
                          Suspend
                        </button>
                      )}
                    </div>
                  </div>

                  {app.statement && (
                    <div className="p-3 rounded-xl bg-white border border-[#F1D6E2] text-xs text-[#5A365F]">
                      <span className="font-semibold text-[#4A1535] block mb-1">
                        Applicant Statement:
                      </span>
                      <p className="leading-relaxed italic">"{app.statement}"</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
