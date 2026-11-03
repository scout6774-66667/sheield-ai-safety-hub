import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Shield, EyeOff, MapPin, Lock, X, Check } from "lucide-react";
import { updateCommunityPrivacy } from "@/lib/her-community.server";
import { toast } from "sonner";

interface CommunityPrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDisplayName: string;
  onUpdated: (newDisplayName: string) => void;
}

export function CommunityPrivacyModal({
  isOpen,
  onClose,
  currentDisplayName,
  onUpdated,
}: CommunityPrivacyModalProps) {
  const [displayName, setDisplayName] = useState(currentDisplayName);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || displayName.trim().length < 2) {
      toast.error("Please enter a valid display name.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await updateCommunityPrivacy({
        data: { displayName: displayName.trim() },
      });
      if (res.success) {
        toast.success("Community display name updated.");
        onUpdated(res.displayName);
        onClose();
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update privacy settings.");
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
              <div className="h-10 w-10 rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A]">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#4A1535]">
                  Your Privacy Matters
                </h3>
                <p className="text-xs text-[#8B5B7D]">
                  Customize your community identity and visibility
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

          <form onSubmit={handleSave} className="py-5 space-y-4 text-xs text-[#5A365F]">
            <div>
              <label className="block font-semibold text-[#4A1535] mb-1.5">
                Community Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Priya S."
                maxLength={40}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A] focus:ring-1 focus:ring-[#5C1D4A]"
                required
              />
              <span className="text-[11px] text-[#8B5B7D] mt-1 block">
                Shown on your community posts, comments, and chat messages.
              </span>
            </div>

            {/* Privacy Commitments */}
            <div className="space-y-3 pt-2">
              <div className="p-3.5 rounded-2xl bg-[#FAF1F6] border border-[#F1D6E2] flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#5C1D4A] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#4A1535] block mb-0.5">Approximate Location Only</strong>
                  <span className="text-[#7A4C6D] leading-relaxed block">
                    Your exact coordinates are never exposed to other members. Safety reports only
                    display general landmarks (e.g. "Salt Lake, Sector V").
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAF1F6] border border-[#F1D6E2] flex items-start gap-3">
                <EyeOff className="h-4 w-4 text-[#5C1D4A] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#4A1535] block mb-0.5">
                    Hidden Contact Information
                  </strong>
                  <span className="text-[#7A4C6D] leading-relaxed block">
                    Your account email, phone number, and emergency contacts are never made public
                    in Her Community.
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAF1F6] border border-[#F1D6E2] flex items-start gap-3">
                <Lock className="h-4 w-4 text-[#5C1D4A] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#4A1535] block mb-0.5">Zero Data Selling</strong>
                  <span className="text-[#7A4C6D] leading-relaxed block">
                    Your safety reports, activity, and travel routines are never monetized,
                    profiled, or sold to third parties.
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#F5E5EF] flex justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full border border-[#F1D6E2] text-[#7A4C6D] text-xs font-medium hover:bg-[#FAF1F6] transition-colors"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 rounded-full bg-[#5C1D4A] text-white text-xs font-medium hover:bg-[#4A1535] transition-colors shadow-xs"
              >
                {isSubmitting ? "Saving..." : "Save Privacy Settings"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
