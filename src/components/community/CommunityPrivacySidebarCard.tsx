import { ShieldCheck, Settings } from "lucide-react";

interface CommunityPrivacySidebarCardProps {
  onOpenPrivacySettings: () => void;
  onOpenReportOrBlock: () => void;
}

export function CommunityPrivacySidebarCard({
  onOpenPrivacySettings,
  onOpenReportOrBlock,
}: CommunityPrivacySidebarCardProps) {
  return (
    <div className="bg-white rounded-3xl p-5 md:p-6 border border-[#F1D6E2] shadow-[0_2px_8px_rgba(92,29,74,0.04)] space-y-4">
      {/* Icon & Title */}
      <div className="flex items-start gap-3.5">
        <div className="h-11 w-11 rounded-2xl bg-[#FAF1F6] text-[#5C1D4A] flex items-center justify-center shrink-0 border border-[#EDCFDD]">
          <ShieldCheck className="h-6 w-6" />
        </div>

        <div>
          <h4 className="font-serif text-lg font-bold text-[#4A1535]">Your privacy matters</h4>
          <p className="text-xs text-[#7A4C6D] mt-1 leading-relaxed">
            Use a display name. Your precise location stays private.
          </p>
        </div>
      </div>

      {/* Action Button: Privacy settings */}
      <button
        onClick={onOpenPrivacySettings}
        className="w-full py-2.5 px-4 rounded-full bg-[#5C1D4A] text-white text-xs font-semibold hover:bg-[#4A1535] transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
      >
        <Settings className="h-3.5 w-3.5" />
        <span>Privacy settings</span>
      </button>

      {/* Link Below: Report or block */}
      <div className="text-center pt-0.5">
        <button
          onClick={onOpenReportOrBlock}
          className="text-xs font-semibold text-[#5C1D4A] hover:underline cursor-pointer"
        >
          Report or block
        </button>
      </div>
    </div>
  );
}
