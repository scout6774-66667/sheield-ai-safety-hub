import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AlertTriangle, UserX, Shield, X, Check } from "lucide-react";
import { submitContentReport } from "@/lib/her-community.server";
import { toast } from "sonner";

interface CommunityBlockReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTargetType?: "POST" | "COMMENT" | "MESSAGE" | "USER";
  defaultTargetId?: string;
  defaultTargetName?: string;
}

export function CommunityBlockReportModal({
  isOpen,
  onClose,
  defaultTargetType = "USER",
  defaultTargetId = "",
  defaultTargetName = "",
}: CommunityBlockReportModalProps) {
  const [targetType, setTargetType] = useState<"POST" | "COMMENT" | "MESSAGE" | "USER">(
    defaultTargetType,
  );
  const [targetId, setTargetId] = useState(defaultTargetId);
  const [reason, setReason] = useState("Harassment or inappropriate behavior");
  const [details, setDetails] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetId.trim()) {
      toast.error("Please specify what or who you are reporting.");
      return;
    }
    if (!reason.trim()) {
      toast.error("Please select or enter a reason for the report.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await submitContentReport({
        data: {
          targetType,
          targetId: targetId.trim(),
          reason: reason.trim(),
          details: details.trim() || undefined,
        },
      });

      if (res.success) {
        toast.success(res.message);
        onClose();
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to submit report.");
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
          className="relative w-full max-w-lg bg-white rounded-3xl p-6 md:p-8 shadow-2xl border border-[#F1D6E2] max-h-[90vh] flex flex-col z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#F5E5EF]">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-red-50 flex items-center justify-center text-red-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#4A1535]">
                  Report Harmful Content
                </h3>
                <p className="text-xs text-[#8B5B7D]">
                  Confidential safety moderation for Her Community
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

          <form onSubmit={handleSubmit} className="py-5 space-y-4 text-xs text-[#5A365F]">
            {defaultTargetName && (
              <div className="p-3 rounded-xl bg-[#FAF1F6] border border-[#F1D6E2] text-[#4A1535] font-semibold">
                Reporting: <span className="font-normal text-[#5C1D4A]">{defaultTargetName}</span>
              </div>
            )}

            <div>
              <label className="block font-semibold text-[#4A1535] mb-1.5">Category</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
              >
                <option value="Harassment or inappropriate behavior">
                  Harassment or inappropriate behavior
                </option>
                <option value="Privacy violation (sharing personal contact or exact GPS)">
                  Privacy violation (sharing personal contact or exact GPS)
                </option>
                <option value="False or misleading safety warning">
                  False or misleading safety warning
                </option>
                <option value="Hate speech or discriminatory content">
                  Hate speech or discriminatory content
                </option>
                <option value="Suspicious identity or male impersonation">
                  Suspicious identity or male impersonation
                </option>
                <option value="Spam or promotional solicitation">
                  Spam or promotional solicitation
                </option>
                <option value="Other concern">Other concern</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#4A1535] mb-1.5">
                Additional Details
              </label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Please describe what occurred to help moderators investigate swiftly..."
                rows={4}
                maxLength={500}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
              />
              <span className="text-[10px] text-[#8B5B7D] mt-0.5 block text-right">
                {details.length}/500
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FAF1F6] border border-[#F1D6E2] text-xs text-[#7A4C6D] space-y-1">
              <strong className="text-[#4A1535] block">Confidentiality Guarantee:</strong>
              The reported person will never know who submitted this report. Content is immediately
              routed to our moderation queue.
            </div>

            <div className="pt-4 border-t border-[#F5E5EF] flex justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full border border-[#F1D6E2] text-[#7A4C6D] text-xs font-medium hover:bg-[#FAF1F6] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 rounded-full bg-red-600 text-white text-xs font-medium hover:bg-red-700 transition-colors shadow-xs"
              >
                {isSubmitting ? "Submitting..." : "Submit Report"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
