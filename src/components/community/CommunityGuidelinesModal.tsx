import { motion, AnimatePresence } from "motion/react";
import { Shield, Lock, EyeOff, AlertTriangle, Heart, CheckCircle2, X } from "lucide-react";

interface CommunityGuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommunityGuidelinesModal({ isOpen, onClose }: CommunityGuidelinesModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-2xl bg-white rounded-3xl p-6 md:p-8 shadow-2xl border border-[#F1D6E2] max-h-[90vh] flex flex-col z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[#F5E5EF]">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A]">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-serif text-2xl font-bold text-[#4A1535]">
                  Community Guidelines
                </h3>
                <p className="text-xs text-[#8B5B7D]">
                  Principles for a safe, respectful, and private space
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

          {/* Scrollable Content */}
          <div className="overflow-y-auto py-5 space-y-5 text-sm text-[#5A365F] pr-1">
            <div className="p-4 rounded-2xl bg-[#FAF1F6] border border-[#F1D6E2] flex items-start gap-3.5">
              <Lock className="h-5 w-5 text-[#5C1D4A] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-[#4A1535]">A Women-Only Safe Haven</h4>
                <p className="text-xs text-[#7A4C6D] mt-1 leading-relaxed">
                  Her Community is a vetted, private sanctuary designed exclusively for women,
                  non-binary individuals, and allies seeking safe travel, peer support, and
                  trustworthy local intelligence.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="h-7 w-7 rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A] shrink-0 mt-0.5">
                  <EyeOff className="h-4 w-4" />
                </div>
                <div>
                  <h5 className="font-semibold text-[#4A1535]">1. Strict Personal Privacy</h5>
                  <p className="text-xs text-[#7A4C6D] mt-0.5 leading-relaxed">
                    Use a display name. Never share phone numbers, exact residential coordinates, or
                    private contact details in public feeds or group chats. Your precise GPS
                    location is never shared without your explicit consent.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-7 w-7 rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A] shrink-0 mt-0.5">
                  <Heart className="h-4 w-4" />
                </div>
                <div>
                  <h5 className="font-semibold text-[#4A1535]">2. Mutual Empathy & Respect</h5>
                  <p className="text-xs text-[#7A4C6D] mt-0.5 leading-relaxed">
                    Treat fellow members with kindness, compassion, and patience. Harassment, hate
                    speech, body-shaming, or dismissive comments will lead to immediate membership
                    suspension.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-7 w-7 rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A] shrink-0 mt-0.5">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <h5 className="font-semibold text-[#4A1535]">
                    3. Verified & Accurate Information
                  </h5>
                  <p className="text-xs text-[#7A4C6D] mt-0.5 leading-relaxed">
                    When sharing local safety reports or news links, specify the approximate
                    landmark and time. Do not spread unverified rumors or fabricated crime alerts.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="h-7 w-7 rounded-full bg-[#FAF1F6] flex items-center justify-center text-[#5C1D4A] shrink-0 mt-0.5">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div>
                  <h5 className="font-semibold text-[#4A1535]">4. Proactive Content Moderation</h5>
                  <p className="text-xs text-[#7A4C6D] mt-0.5 leading-relaxed">
                    If you encounter inappropriate behavior, harassment, or a suspicious profile,
                    use the Report button. Our moderators review every flagged item promptly to
                    ensure safety.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-[#F5E5EF] flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-full bg-[#5C1D4A] text-white font-medium text-xs hover:bg-[#4A1535] transition-colors shadow-xs"
            >
              I Understand & Agree
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
