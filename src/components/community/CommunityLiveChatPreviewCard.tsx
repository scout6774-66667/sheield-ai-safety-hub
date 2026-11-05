import { MessageSquare, ArrowRight } from "lucide-react";

interface LiveChatMessage {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string | null;
  isCurrentUser: boolean;
  createdAt: string;
}

interface CommunityLiveChatPreviewCardProps {
  group: { id: string; name: string; slug: string } | null;
  messages: LiveChatMessage[];
  loading: boolean;
  onOpenChat: (groupId?: string) => void;
}

export function CommunityLiveChatPreviewCard({
  group,
  messages,
  loading,
  onOpenChat,
}: CommunityLiveChatPreviewCardProps) {
  return (
    <div className="bg-white rounded-3xl p-5 border border-[#F1D6E2] shadow-[0_2px_8px_rgba(92,29,74,0.04)] space-y-3.5">
      {/* Header Badge */}
      <div className="flex items-center gap-1.5 text-[#5C1D4A]">
        <MessageSquare className="h-4 w-4" />
        <span className="text-[11px] font-bold tracking-wider uppercase">Live Chat</span>
      </div>

      {/* Group Title */}
      {group ? (
        <h4 className="font-serif text-lg font-bold text-[#4A1535]">{group.name}</h4>
      ) : (
        <h4 className="font-serif text-lg font-bold text-[#4A1535]">Community Chat</h4>
      )}

      {/* Messages Preview Bubbles */}
      <div className="space-y-2.5">
        {loading ? (
          <div className="py-4 text-center text-xs text-[#8B5B7D]">Loading recent chat...</div>
        ) : messages.length === 0 ? (
          <div className="py-5 text-center text-xs text-[#8B5B7D] italic">No messages yet.</div>
        ) : (
          messages.slice(-3).map((msg) => {
            const initial = msg.senderName.charAt(0).toUpperCase();

            return (
              <div key={msg.id} className="flex items-start gap-2.5">
                <div className="h-7 w-7 rounded-full overflow-hidden bg-[#FAF1F6] text-[#5C1D4A] font-bold text-[10px] flex items-center justify-center shrink-0 border border-[#EDCFDD] mt-0.5">
                  {msg.senderAvatar ? (
                    <img
                      src={msg.senderAvatar}
                      alt={msg.senderName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span>{initial}</span>
                  )}
                </div>

                <div className="bg-[#FAF5F8] border border-[#F1D6E2] rounded-2xl rounded-tl-xs px-3.5 py-2 text-xs text-[#4A1535] leading-relaxed max-w-[85%] shadow-2xs">
                  <span className="font-semibold text-[10px] text-[#5C1D4A] block mb-0.5">
                    {msg.senderName}
                  </span>
                  {msg.content}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Link Button */}
      <div className="pt-2 text-center border-t border-[#F5E5EF]">
        <button
          onClick={() => onOpenChat(group?.id)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C1D4A] hover:underline cursor-pointer"
        >
          <span>Open chat</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
