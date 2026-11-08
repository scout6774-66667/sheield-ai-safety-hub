import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Lock, Clock, AlertCircle, X, Sparkles, UserCheck, Shield, RotateCcw } from "lucide-react";
import { applyForHerCommunity } from "@/lib/her-community.server";
import { toast } from "sonner";

interface CommunityMembershipModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStatus: "NOT_APPLIED" | "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  initialDisplayName?: string;
  initialStatement?: string | null;
  initialReviewNotes?: string | null;
  onStatusUpdated: (newStatus: "PENDING" | "APPROVED", displayName: string) => void;
}

export function CommunityMembershipModal({
  isOpen,
  onClose,
  currentStatus,
  initialDisplayName = "",
  initialStatement = "",
  initialReviewNotes = null,
  onStatusUpdated,
}: CommunityMembershipModalProps) {
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [statement, setStatement] = useState(initialStatement || "");
  const [guidelinesAccepted, setGuidelinesAccepted] = useState(false);
  const [eligibilityDeclared, setEligibilityDeclared] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showReapplyForm, setShowReapplyForm] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || displayName.trim().length < 2) {
      toast.error("Please enter a valid display name (at least 2 characters).");
      return;
    }
    if (!statement.trim() || statement.trim().length < 20) {
      toast.error(
        "Please provide a statement of at least 20 characters explaining why you want to join.",
      );
      return;
    }
    if (!eligibilityDeclared) {
      toast.error("Please confirm the community eligibility declaration.");
      return;
    }
    if (!guidelinesAccepted) {
      toast.error("Please review and agree to the community safety guidelines.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await applyForHerCommunity({
        data: {
          displayName: displayName.trim(),
          statement: statement.trim(),
          guidelinesAccepted: true,
          eligibilityDeclared: true,
        },
      });

      if (res.success) {
        toast.success(res.message);
        onStatusUpdated(res.status as any, res.displayName || displayName);
        onClose();
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to submit application. Please try again.");
    } finally {
      setIsSubmitting(false);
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
          className="relative w-full max-w-xl bg-white rounded-3xl p-6 md:p-8 shadow-2xl border border-[#F1D6E2] max-h-[90vh] flex flex-col z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#F5E5EF]">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A]">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#4A1535]">
                  Her Community Access
                </h3>
                <p className="text-xs text-[#8B5B7D]">Women-only reviewed peer space</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="h-8 w-8 rounded-full flex items-center justify-center text-[#8B5B7D] hover:bg-[#FAF1F6] hover:text-[#4A1535] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="overflow-y-auto py-5 pr-1 text-sm text-[#5A365F]">
            {currentStatus === "APPROVED" ? (
              <div className="text-center py-6 space-y-3">
                <div className="h-16 w-16 mx-auto rounded-full bg-[#EBF7EE] text-emerald-600 flex items-center justify-center">
                  <UserCheck className="h-8 w-8" />
                </div>
                <h4 className="font-serif text-xl font-bold text-[#4A1535]">
                  You are an Approved Member
                </h4>
                <p className="text-xs text-[#7A4C6D] max-w-md mx-auto leading-relaxed">
                  You have full verified access to private circles, chat rooms, community
                  discussions, and safety reports.
                </p>
                <div className="pt-4">
                  <button
                    onClick={onClose}
                    className="px-6 py-2 rounded-full bg-[#5C1D4A] text-white text-xs font-medium hover:bg-[#4A1535] transition-colors cursor-pointer"
                  >
                    Return to Community
                  </button>
                </div>
              </div>
            ) : currentStatus === "PENDING" ? (
              <div className="text-center py-6 space-y-4">
                <div className="h-16 w-16 mx-auto rounded-full bg-[#FEF4E8] text-amber-600 flex items-center justify-center">
                  <Clock className="h-8 w-8 animate-pulse" />
                </div>
                <h4 className="font-serif text-xl font-bold text-[#4A1535]">
                  Application Under Review
                </h4>
                <p className="text-xs text-[#7A4C6D] max-w-md mx-auto leading-relaxed">
                  Your membership application for Her Community is currently being reviewed by
                  community moderators. To protect member safety, our team carefully verifies all
                  access requests.
                </p>
                <div className="p-4 rounded-2xl bg-[#FAF1F6] border border-[#F1D6E2] text-left text-xs space-y-1.5">
                  <div className="font-semibold text-[#4A1535]">Submitted Display Name:</div>
                  <div className="text-[#5C1D4A] font-medium">{displayName || "Not specified"}</div>
                  {statement && (
                    <>
                      <div className="font-semibold text-[#4A1535] mt-2">Statement:</div>
                      <div className="text-[#7A4C6D] italic">"{statement}"</div>
                    </>
                  )}
                </div>
                <p className="text-[11px] text-[#8B5B7D]">
                  You will receive an in-app notification as soon as the review is complete.
                  Duplicate submissions are disabled while under review.
                </p>
              </div>
            ) : currentStatus === "SUSPENDED" ? (
              <div className="text-center py-6 space-y-3">
                <div className="h-16 w-16 mx-auto rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                  <AlertCircle className="h-8 w-8" />
                </div>
                <h4 className="font-serif text-xl font-bold text-red-700">Access Suspended</h4>
                <p className="text-xs text-[#7A4C6D] max-w-md mx-auto leading-relaxed">
                  Your access to Her Community has been temporarily suspended following content
                  reports or safety policy violations.
                </p>
                {initialReviewNotes && (
                  <div className="p-3.5 rounded-2xl bg-red-50/60 border border-red-200 text-left text-xs text-red-800">
                    <span className="font-semibold block mb-0.5">Moderator Note:</span>
                    <span>{initialReviewNotes}</span>
                  </div>
                )}
                <p className="text-[11px] text-[#8B5B7D] pt-2">
                  If you believe this was an error, please reach out to safety support.
                </p>
              </div>
            ) : currentStatus === "REJECTED" && !showReapplyForm ? (
              <div className="text-center py-6 space-y-4">
                <div className="h-16 w-16 mx-auto rounded-full bg-[#FAF1F6] text-[#5C1D4A] flex items-center justify-center">
                  <Shield className="h-8 w-8" />
                </div>
                <h4 className="font-serif text-xl font-bold text-[#4A1535]">
                  Application Not Approved
                </h4>
                <p className="text-xs text-[#7A4C6D] max-w-md mx-auto leading-relaxed">
                  Thank you for your interest in Her Community. At this time, our safety moderation
                  team was unable to approve your application based on our community eligibility
                  criteria.
                </p>
                {initialReviewNotes && (
                  <div className="p-3.5 rounded-2xl bg-[#FAF1F6] border border-[#F1D6E2] text-left text-xs text-[#5C1D4A]">
                    <span className="font-semibold text-[#4A1535] block mb-0.5">
                      Feedback from Moderator:
                    </span>
                    <span>{initialReviewNotes}</span>
                  </div>
                )}
                <div className="pt-2">
                  <button
                    onClick={() => setShowReapplyForm(true)}
                    className="px-6 py-2.5 rounded-full bg-[#5C1D4A] text-white text-xs font-semibold hover:bg-[#4A1535] transition shadow-xs flex items-center gap-2 mx-auto cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Re-apply for Membership</span>
                  </button>
                </div>
              </div>
            ) : (
              /* NOT_APPLIED or REAPPLY FORM */
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#FAF1F6] border border-[#F1D6E2] flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-[#5C1D4A] shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed text-[#7A4C6D]">
                    <strong className="text-[#4A1535] block mb-0.5">
                      Privacy-First Community Policy
                    </strong>
                    We do not require government ID uploads, phone number publication, or facial
                    biometric scanning. We rely on community guidelines, self-declaration, and human
                    moderation to keep our space safe.
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A1535] mb-1.5">
                    Community Display Name *
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Priya S. or Ananya"
                    maxLength={40}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A] focus:ring-1 focus:ring-[#5C1D4A]"
                    required
                  />
                  <span className="text-[10px] text-[#8B5B7D] mt-1 block">
                    Your real account name, email, and phone are never displayed publicly.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A1535] mb-1.5">
                    Why do you wish to join Her Community? *
                  </label>
                  <textarea
                    value={statement}
                    onChange={(e) => setStatement(e.target.value)}
                    placeholder="Tell us about yourself, what brings you to Her Community, and how you hope to contribute to or benefit from peer safety support (min 20 characters)..."
                    rows={4}
                    maxLength={1000}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A] focus:ring-1 focus:ring-[#5C1D4A]"
                    required
                  />
                  <span className="text-[10px] text-[#8B5B7D] mt-0.5 block text-right">
                    {statement.length}/1000
                  </span>
                </div>

                {/* Eligibility Declaration Checkbox */}
                <div className="p-3 rounded-xl bg-white border border-[#F1D6E2] flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    id="eligibility_declare"
                    checked={eligibilityDeclared}
                    onChange={(e) => setEligibilityDeclared(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-[#5C1D4A] border-gray-300 cursor-pointer"
                    required
                  />
                  <label
                    htmlFor="eligibility_declare"
                    className="text-xs text-[#5A365F] cursor-pointer"
                  >
                    I declare that I identify as a woman and am eligible to participate in Her
                    Community's private women-only space.
                  </label>
                </div>

                {/* Guidelines Acceptance Checkbox */}
                <div className="p-3 rounded-xl bg-white border border-[#F1D6E2] flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    id="guidelines_accept"
                    checked={guidelinesAccepted}
                    onChange={(e) => setGuidelinesAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-[#5C1D4A] border-gray-300 cursor-pointer"
                    required
                  />
                  <label
                    htmlFor="guidelines_accept"
                    className="text-xs text-[#5A365F] cursor-pointer"
                  >
                    I agree to the <strong>Her Community Guidelines</strong>. I promise to treat
                    members with respect, preserve privacy, and never share harassment or false
                    information.
                  </label>
                </div>

                <div className="pt-2 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-full border border-[#F1D6E2] text-[#7A4C6D] text-xs font-medium hover:bg-[#FAF1F6] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2 rounded-full bg-[#5C1D4A] text-white text-xs font-medium hover:bg-[#4A1535] transition-colors disabled:opacity-60 shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    {isSubmitting ? "Submitting..." : "Submit Application"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
