import { useState, useEffect } from "react";
import { X, ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";

interface CommunityMediaAttachment {
  id: string;
  url: string | null;
  fileName: string;
  mimeType: string;
  fileSize?: number;
  altText?: string;
}

interface CommunityImageViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  attachments: CommunityMediaAttachment[];
  initialIndex?: number;
  postAuthorName?: string;
}

export function CommunityImageViewerModal({
  isOpen,
  onClose,
  attachments,
  initialIndex = 0,
  postAuthorName = "Community Member",
}: CommunityImageViewerModalProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft" && currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1);
      } else if (e.key === "ArrowRight" && currentIndex < attachments.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, currentIndex, attachments.length, onClose]);

  if (!isOpen || attachments.length === 0) return null;

  const currentAttachment = attachments[currentIndex] || attachments[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo viewer - ${currentAttachment.altText || "Community photo"}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl w-full max-h-[92vh] flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar with count & close */}
        <div className="w-full flex items-center justify-between text-white/90 pb-3 px-2">
          <div className="flex items-center gap-2 text-xs md:text-sm">
            <span className="font-semibold">{postAuthorName}&apos;s photo</span>
            {attachments.length > 1 && (
              <span className="px-2 py-0.5 rounded-full bg-white/20 text-xs">
                {currentIndex + 1} / {attachments.length}
              </span>
            )}
          </div>

          <button
            onClick={onClose}
            aria-label="Close photo viewer"
            className="p-2 rounded-full bg-white/10 hover:bg-white/25 text-white transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Main image container */}
        <div className="relative w-full flex items-center justify-center min-h-[300px] max-h-[75vh] overflow-hidden rounded-2xl bg-black/50 border border-white/10">
          {currentAttachment.url ? (
            <img
              src={currentAttachment.url}
              alt={currentAttachment.altText || `Photo ${currentIndex + 1} by ${postAuthorName}`}
              className="max-h-[75vh] w-auto max-w-full object-contain select-none"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-white/70 space-y-2">
              <ImageIcon className="h-12 w-12 stroke-1" />
              <p className="text-sm">Image preview unavailable or expired.</p>
            </div>
          )}

          {/* Navigation Arrows */}
          {attachments.length > 1 && currentIndex > 0 && (
            <button
              onClick={() => setCurrentIndex((prev) => prev - 1)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white transition shadow-lg cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          {attachments.length > 1 && currentIndex < attachments.length - 1 && (
            <button
              onClick={() => setCurrentIndex((prev) => prev + 1)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white transition shadow-lg cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Caption / Alt text footer */}
        {currentAttachment.altText && (
          <div className="w-full text-center text-xs text-white/80 mt-2.5 px-4 line-clamp-2">
            {currentAttachment.altText}
          </div>
        )}
      </div>
    </div>
  );
}
