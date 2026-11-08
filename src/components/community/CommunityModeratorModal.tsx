import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ShieldCheck,
  UserCheck,
  UserX,
  Clock,
  X,
  Check,
  RefreshCw,
  RotateCcw,
  History,
  AlertTriangle,
} from "lucide-react";
import {
  listCommunityApplications,
  reviewCommunityApplication,
  listCommunityMembershipAuditLogs,
} from "@/lib/her-community.server";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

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
  const [activeView, setActiveView] = useState<"APPLICATIONS" | "AUDIT">("APPLICATIONS");
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [filterStatus, setFilterStatus] = useState<
    "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED" | "ALL"
  >("PENDING");

  // Notes drawer for rejection / suspension
  const [selectedAction, setSelectedAction] = useState<{
    targetUserId: string;
    targetName: string;
    decision: "APPROVED" | "REJECTED" | "SUSPENDED";
  } | null>(null);
  const [feedbackNotes, setFeedbackNotes] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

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

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const res = await listCommunityMembershipAuditLogs();
      if (res.success) {
        setAuditLogs(res.logs);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to load audit history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      if (activeView === "APPLICATIONS") {
        fetchApplications();
      } else {
        fetchAuditLogs();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, activeView, filterStatus]);

  if (!isOpen) return null;

  const handleOpenDecisionPrompt = (
    targetUserId: string,
    targetName: string,
    decision: "APPROVED" | "REJECTED" | "SUSPENDED",
  ) => {
    if (decision === "APPROVED") {
      // Direct approval without extra notes modal
      executeDecision(targetUserId, decision, "");
    } else {
      setSelectedAction({ targetUserId, targetName, decision });
      setFeedbackNotes("");
    }
  };

  const executeDecision = async (
    targetUserId: string,
    decision: "APPROVED" | "REJECTED" | "SUSPENDED",
    notes: string,
  ) => {
    setActionLoading(true);
    try {
      const res = await reviewCommunityApplication({
        data: { targetUserId, decision, notes },
      });
      if (res.success) {
        toast.success(`Application marked as ${decision.toLowerCase()}.`);
        setSelectedAction(null);
        setFeedbackNotes("");
        fetchApplications();
        if (onApplicationReviewed) onApplicationReviewed();
      }
    } catch (err: any) {
      toast.error(err.message || "Could not update application.");
    } finally {
      setActionLoading(false);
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
                  Review Her Community access applications and manage member trust
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="h-8 w-8 rounded-full flex items-center justify-center text-[#8B5B7D] hover:bg-[#FAF1F6] hover:text-[#4A1535] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Top View Selector: Applications vs Audit History */}
          <div className="flex items-center justify-between pt-3 pb-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveView("APPLICATIONS")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  activeView === "APPLICATIONS"
                    ? "bg-[#5C1D4A] text-white shadow-xs"
                    : "bg-[#FAF1F6] text-[#7A4C6D] hover:bg-[#F5E5EF]"
                }`}
              >
                Applications Queue
              </button>
              <button
                onClick={() => setActiveView("AUDIT")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                  activeView === "AUDIT"
                    ? "bg-[#5C1D4A] text-white shadow-xs"
                    : "bg-[#FAF1F6] text-[#7A4C6D] hover:bg-[#F5E5EF]"
                }`}
              >
                <History className="h-3.5 w-3.5" />
                <span>Audit Trail</span>
              </button>
            </div>

            <button
              onClick={activeView === "APPLICATIONS" ? fetchApplications : fetchAuditLogs}
              className="p-1.5 rounded-full text-[#8B5B7D] hover:bg-[#FAF1F6] cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>

          {/* Applications View */}
          {activeView === "APPLICATIONS" ? (
            <>
              {/* Filter status tabs */}
              <div className="flex items-center gap-2 py-2 border-b border-[#F5E5EF] overflow-x-auto no-scrollbar">
                {(["PENDING", "APPROVED", "REJECTED", "SUSPENDED", "ALL"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setFilterStatus(s)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      filterStatus === s
                        ? "bg-[#5C1D4A] text-white shadow-xs"
                        : "bg-[#FAF1F6] text-[#7A4C6D] hover:bg-[#F5E5EF]"
                    }`}
                  >
                    {s === "ALL" ? "All" : s.charAt(0) + s.slice(1).toLowerCase()}
                  </button>
                ))}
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
                            Account: {app.user?.full_name} • City:{" "}
                            {app.user?.address_city || "Kolkata"} • Submitted:{" "}
                            {new Date(app.created_at).toLocaleDateString()}
                          </span>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          {app.status !== "APPROVED" && (
                            <button
                              onClick={() =>
                                handleOpenDecisionPrompt(app.user_id, app.display_name, "APPROVED")
                              }
                              disabled={actionLoading}
                              className="px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>{app.status === "SUSPENDED" ? "Reinstate" : "Approve"}</span>
                            </button>
                          )}
                          {app.status !== "REJECTED" && (
                            <button
                              onClick={() =>
                                handleOpenDecisionPrompt(app.user_id, app.display_name, "REJECTED")
                              }
                              disabled={actionLoading}
                              className="px-3 py-1.5 rounded-full bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 transition disabled:opacity-50 flex items-center gap-1 cursor-pointer"
                            >
                              <UserX className="h-3.5 w-3.5" />
                              <span>Reject</span>
                            </button>
                          )}
                          {app.status !== "SUSPENDED" && (
                            <button
                              onClick={() =>
                                handleOpenDecisionPrompt(app.user_id, app.display_name, "SUSPENDED")
                              }
                              disabled={actionLoading}
                              className="px-3 py-1.5 rounded-full border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                            >
                              <span>Suspend</span>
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

                      {app.review_notes && (
                        <div className="p-2.5 rounded-xl bg-white/80 border border-[#F1D6E2] text-[11px] text-[#7A4C6D]">
                          <span className="font-semibold text-[#5C1D4A]">Previous Note: </span>
                          <span>{app.review_notes}</span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            /* Audit Log View */
            <div className="overflow-y-auto py-4 space-y-3 pr-1 flex-1">
              {loading ? (
                <div className="py-12 text-center text-xs text-[#8B5B7D] flex items-center justify-center gap-2">
                  <RefreshCw className="h-4 w-4 animate-spin text-[#5C1D4A]" />
                  Loading audit log...
                </div>
              ) : auditLogs.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#8B5B7D]">
                  No moderation actions logged yet.
                </div>
              ) : (
                auditLogs.map((log) => {
                  const timeAgo = formatDistanceToNow(new Date(log.createdAt), { addSuffix: true });
                  return (
                    <div
                      key={log.id}
                      className="p-3.5 rounded-2xl bg-[#FAF1F6]/50 border border-[#F1D6E2] space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#4A1535]">
                          {log.reviewerName} updated {log.userName}
                        </span>
                        <span className="text-[11px] text-[#8B5B7D]">{timeAgo}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 font-bold uppercase">
                          {log.previousStatus}
                        </span>
                        <span>→</span>
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold uppercase ${
                            log.newStatus === "APPROVED"
                              ? "bg-emerald-100 text-emerald-800"
                              : log.newStatus === "SUSPENDED"
                                ? "bg-red-100 text-red-800"
                                : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {log.newStatus}
                        </span>
                      </div>
                      {log.notes && (
                        <p className="text-[11px] text-[#7A4C6D] italic pt-0.5">
                          Note: "{log.notes}"
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Feedback Notes Prompt Modal */}
          {selectedAction && (
            <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
              <div className="bg-white rounded-3xl p-6 border border-[#F1D6E2] max-w-md w-full shadow-2xl space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#F5E5EF]">
                  <h4 className="font-serif font-bold text-base text-[#4A1535]">
                    {selectedAction.decision === "REJECTED"
                      ? "Reject Application"
                      : "Suspend Access"}
                  </h4>
                  <button
                    onClick={() => setSelectedAction(null)}
                    className="p-1 rounded-full text-[#8B5B7D] hover:bg-[#FAF1F6]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="text-xs text-[#7A4C6D]">
                  Set status of <strong>{selectedAction.targetName}</strong> to{" "}
                  <strong className="uppercase text-[#5C1D4A]">{selectedAction.decision}</strong>.
                  You can optionally provide applicant-facing feedback notes below.
                </p>

                <textarea
                  value={feedbackNotes}
                  onChange={(e) => setFeedbackNotes(e.target.value)}
                  placeholder="Optional reason or feedback (e.g. Please provide more detail in your statement)..."
                  rows={3}
                  maxLength={500}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                />

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setSelectedAction(null)}
                    className="px-4 py-1.5 rounded-full border border-[#F1D6E2] text-[#7A4C6D] text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() =>
                      executeDecision(
                        selectedAction.targetUserId,
                        selectedAction.decision,
                        feedbackNotes,
                      )
                    }
                    disabled={actionLoading}
                    className="px-5 py-1.5 rounded-full bg-[#5C1D4A] text-white text-xs font-semibold hover:bg-[#4A1535] disabled:opacity-50"
                  >
                    {actionLoading ? "Saving..." : "Confirm Action"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
