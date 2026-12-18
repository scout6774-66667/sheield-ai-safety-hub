import { useState, useEffect, useRef } from "react";
import {
  MessageCircle,
  AlertTriangle,
  Newspaper,
  Send,
  X,
  MapPin,
  Clock,
  Link,
  Image as ImageIcon,
  UploadCloud,
  AlertCircle,
  Lock,
  Globe,
  Loader2,
} from "lucide-react";
import { createCommunityPost } from "@/lib/her-community.server";
import {
  getCommunityMediaConfig,
  uploadCommunityPostMedia,
  removeCommunityPendingMedia,
} from "@/lib/community-media.server";
import { fetchUrlMetadata } from "@/lib/safety-news.server";
import { toast } from "sonner";

interface CommunityPostComposerProps {
  currentUser: {
    id: string;
    displayName: string;
    profileImage?: string | null;
  };
  circles?: Array<{ id: string; name: string }>;
  onPostCreated: () => void;
  onRequestMembership: () => void;
  isApproved: boolean;
}

interface PendingAttachmentItem {
  id: string;
  fileName: string;
  previewUrl: string;
  fileSize: number;
  altText: string;
  isUploading: boolean;
  error?: string;
}

export function CommunityPostComposer({
  currentUser,
  circles = [],
  onPostCreated,
  onRequestMembership,
  isApproved,
}: CommunityPostComposerProps) {
  const [activeType, setActiveType] = useState<"DISCUSSION" | "SAFETY_REPORT" | "NEWS_SHARE">(
    "DISCUSSION",
  );
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetchingMeta, setIsFetchingMeta] = useState(false);

  // Storage capability
  const [mediaConfig, setMediaConfig] = useState<{
    isConfigured: boolean;
    maxUploadSizeMb: number;
    allowedMimeTypes: string[];
  }>({
    isConfigured: false,
    maxUploadSizeMb: 10,
    allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
  });

  // Attachments state
  const [attachments, setAttachments] = useState<PendingAttachmentItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form Fields
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Local update");
  const [groupId, setGroupId] = useState<string>("");
  const [includeLocation, setIncludeLocation] = useState(false);
  const [locationName, setLocationName] = useState("");
  const [incidentTime, setIncidentTime] = useState("");
  const [newsUrl, setNewsUrl] = useState("");
  const [newsTitle, setNewsTitle] = useState("");
  const [newsSource, setNewsSource] = useState("");

  const draftStorageKey = `sheield_community_draft_${currentUser.id}`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(draftStorageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.activeType) setActiveType(parsed.activeType);
        if (parsed.title) setTitle(parsed.title);
        if (parsed.content) setContent(parsed.content);
        if (parsed.category) setCategory(parsed.category);
        if (parsed.locationName) setLocationName(parsed.locationName);
      }
    } catch {
      // Ignore storage errors
    }
  }, [draftStorageKey]);

  useEffect(() => {
    try {
      if (content.trim() || title.trim() || locationName.trim()) {
        localStorage.setItem(
          draftStorageKey,
          JSON.stringify({ activeType, title, content, category, locationName }),
        );
      } else {
        localStorage.removeItem(draftStorageKey);
      }
    } catch {
      // Ignore storage errors
    }
  }, [draftStorageKey, activeType, title, content, category, locationName]);

  useEffect(() => {
    getCommunityMediaConfig()
      .then((res) => {
        if (res) {
          setMediaConfig({
            isConfigured: res.isConfigured,
            maxUploadSizeMb: res.maxFileSizeMb,
            allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
          });
        }
      })
      .catch(() => {
        // Fallback gracefully
      });
  }, []);

  const handleFocus = () => {
    if (!isApproved) {
      onRequestMembership();
      return;
    }
    setIsExpanded(true);
  };

  const handleSelectType = (type: "DISCUSSION" | "SAFETY_REPORT" | "NEWS_SHARE") => {
    if (!isApproved) {
      onRequestMembership();
      return;
    }
    setActiveType(type);
    setIsExpanded(true);
    if (type === "SAFETY_REPORT") {
      setIncludeLocation(true);
      if (category === "Local update") {
        setCategory("Poor Lighting");
      }
    }
  };

  const handleUrlBlur = async () => {
    if (!newsUrl.trim() || newsTitle.trim()) return;
    setIsFetchingMeta(true);
    try {
      const res = await fetchUrlMetadata({ data: { url: newsUrl.trim() } });
      if (res.success && res.metadata) {
        if (res.metadata.title) setNewsTitle(res.metadata.title);
        if (res.metadata.siteName) setNewsSource(res.metadata.siteName);
      }
    } catch {
      // Graceful fallback
    } finally {
      setIsFetchingMeta(false);
    }
  };

  // Handle Image Selection
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (!mediaConfig.isConfigured) {
      toast.error(
        "Photo uploads require cloud media storage credentials. Caption posting remains active.",
      );
      return;
    }

    const availableSlots = 5 - attachments.length;
    if (availableSlots <= 0) {
      toast.error("You can upload up to 5 photos per post.");
      return;
    }

    const filesToUpload = files.slice(0, availableSlots);

    for (const file of filesToUpload) {
      if (!mediaConfig.allowedMimeTypes.includes(file.type)) {
        toast.error(`"${file.name}" has an unsupported format. Use JPEG, PNG, or WebP.`);
        continue;
      }

      if (file.size > mediaConfig.maxUploadSizeMb * 1024 * 1024) {
        toast.error(
          `"${file.name}" exceeds the ${mediaConfig.maxUploadSizeMb}MB maximum file size.`,
        );
        continue;
      }

      const tempId = "temp-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
      const previewUrl = URL.createObjectURL(file);

      // Add optimistic pending item
      setAttachments((prev) => [
        ...prev,
        {
          id: tempId,
          fileName: file.name,
          previewUrl,
          fileSize: file.size,
          altText: "",
          isUploading: true,
        },
      ]);

      // Read as base64
      const reader = new FileReader();
      reader.onload = async () => {
        const resultStr = String(reader.result || "");
        const base64Data = resultStr.includes(",") ? resultStr.split(",")[1] : resultStr;

        try {
          const res = await uploadCommunityPostMedia({
            data: {
              fileName: file.name,
              fileSize: file.size,
              mimeType: file.type as "image/jpeg" | "image/png" | "image/webp",
              base64Data,
              altText: file.name.replace(/\.[^/.]+$/, ""),
            },
          });

          if (res.success && res.pendingMediaId) {
            setAttachments((prev) =>
              prev.map((item) =>
                item.id === tempId
                  ? {
                      ...item,
                      id: res.pendingMediaId,
                      altText: res.altText || "",
                      isUploading: false,
                    }
                  : item,
              ),
            );
          } else {
            throw new Error("Upload failed");
          }
        } catch (err: any) {
          toast.error(err.message || `Failed to upload ${file.name}`);
          setAttachments((prev) => prev.filter((item) => item.id !== tempId));
        }
      };

      reader.onerror = () => {
        toast.error(`Error reading ${file.name}`);
        setAttachments((prev) => prev.filter((item) => item.id !== tempId));
      };

      reader.readAsDataURL(file);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemoveAttachment = async (id: string) => {
    const item = attachments.find((a) => a.id === id);
    if (!item) return;

    setAttachments((prev) => prev.filter((a) => a.id !== id));
    URL.revokeObjectURL(item.previewUrl);

    if (!id.startsWith("temp-")) {
      try {
        await removeCommunityPendingMedia({ data: { pendingId: id } });
      } catch {
        // Non-critical
      }
    }
  };

  const handleUpdateAltText = (id: string, text: string) => {
    setAttachments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, altText: text.slice(0, 150) } : a)),
    );
  };

  const resetForm = () => {
    setContent("");
    setTitle("");
    setCategory("Local update");
    setGroupId("");
    setIncludeLocation(false);
    setLocationName("");
    setIncidentTime("");
    setNewsUrl("");
    setNewsTitle("");
    setNewsSource("");
    attachments.forEach((a) => URL.revokeObjectURL(a.previewUrl));
    setAttachments([]);
    setIsExpanded(false);
    try {
      localStorage.removeItem(draftStorageKey);
    } catch {
      // Ignore storage errors
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isApproved) {
      onRequestMembership();
      return;
    }

    // Check if any attachments are still uploading
    if (attachments.some((a) => a.isUploading)) {
      toast.info("Please wait for all photos to finish uploading.");
      return;
    }

    const effectiveContent = content.trim();
    const hasAttachments = attachments.length > 0;
    const hasText = effectiveContent.length > 0 || title.trim().length > 0;

    if (!hasText && !hasAttachments) {
      toast.error("Please enter a caption or upload at least one photo.");
      return;
    }

    if (activeType === "SAFETY_REPORT") {
      if (!title.trim() || title.trim().length < 5) {
        toast.error("Safety report title must be at least 5 characters.");
        return;
      }
      if (!locationName.trim()) {
        toast.error("Approximate location is required for a safety report.");
        return;
      }
    } else if (activeType === "NEWS_SHARE") {
      if (!newsUrl.trim()) {
        toast.error("Please provide the source article URL.");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const res = await createCommunityPost({
        data: {
          postType: activeType,
          content: effectiveContent,
          title: title.trim() || undefined,
          category: activeType === "SAFETY_REPORT" ? category : undefined,
          groupId: groupId || undefined,
          pendingAttachmentIds: attachments.map((a) => a.id),
          locationName: includeLocation && locationName.trim() ? locationName.trim() : undefined,
          incidentTime: incidentTime || undefined,
          newsUrl: newsUrl.trim() || undefined,
          newsTitle: newsTitle.trim() || undefined,
          newsSource: newsSource.trim() || undefined,
        },
      });

      if (res.success) {
        toast.success(res.message);
        resetForm();
        onPostCreated();
      }
    } catch (err: any) {
      // Preserve draft on failure as required by guidelines!
      toast.error(err.message || "Could not publish post. Your draft has been preserved.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const initials = currentUser.displayName
    ? currentUser.displayName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "ME";

  return (
    <div className="bg-white rounded-3xl p-5 border border-[#F1D6E2] shadow-[0_2px_8px_rgba(92,29,74,0.04)] transition-all">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Top row: Avatar + Display Name + Audience Selector */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full overflow-hidden bg-[#FAF1F6] text-[#5C1D4A] font-bold text-xs flex items-center justify-center shrink-0 border border-[#EDCFDD]">
              {currentUser.profileImage ? (
                <img
                  src={currentUser.profileImage}
                  alt={currentUser.displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>

            <div>
              <span className="font-serif font-bold text-sm text-[#4A1535] block">
                {currentUser.displayName}
              </span>
              <div className="flex items-center gap-1.5 text-[11px] text-[#8B5B7D]">
                <span>Publishing to:</span>
                <select
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  className="bg-transparent font-semibold text-[#5C1D4A] focus:outline-none cursor-pointer"
                >
                  <option value="">Community members</option>
                  {circles.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Audience Icon Badge */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF1F6] border border-[#EDCFDD] text-[11px] text-[#5C1D4A] font-semibold">
            {groupId ? <Lock className="h-3 w-3" /> : <Globe className="h-3 w-3" />}
            <span>{groupId ? "Private Circle" : "All Members"}</span>
          </div>
        </div>

        {/* Caption Field with Character Counter */}
        <div className="relative">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value.slice(0, 5000))}
            onFocus={handleFocus}
            rows={isExpanded ? 3 : 2}
            placeholder={
              activeType === "SAFETY_REPORT"
                ? "Describe what happened, exact surroundings, or precautions for others..."
                : "What's happening in your commute or local area? Write a caption or share thoughts..."
            }
            className="w-full px-4 py-3 rounded-2xl border border-[#F1D6E2] bg-[#FAF5F8]/60 text-xs md:text-sm text-[#4A1535] placeholder:text-[#8B5B7D] focus:outline-none focus:border-[#5C1D4A] focus:bg-white transition-all shadow-2xs resize-none"
          />
          <div className="absolute right-3 bottom-2 text-[10px] text-[#8B5B7D]">
            {content.length} / 5,000
          </div>
        </div>

        {/* Expanded forms for detailed post types */}
        {isExpanded && (
          <div className="pt-2 border-t border-[#F5E5EF] space-y-3.5 animate-fadeIn">
            {/* Header info based on active type */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5C1D4A]">
                {activeType === "DISCUSSION"
                  ? "Discussion Post"
                  : activeType === "SAFETY_REPORT"
                    ? "Community Safety Report"
                    : "Share Verified News"}
              </span>
              <button
                type="button"
                onClick={resetForm}
                className="text-[#8B5B7D] hover:text-[#4A1535] text-xs flex items-center gap-1 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" /> Cancel
              </button>
            </div>

            {/* Storage configuration banner if unconfigured */}
            {!mediaConfig.isConfigured && (
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-semibold text-amber-950">Photo Storage Unavailable</p>
                  <p className="text-amber-800 leading-relaxed text-[11px]">
                    Photo uploads require server storage credentials
                    (`FIREBASE_SERVICE_ACCOUNT_KEY`). Discussions, safety reports, and news posts
                    remain active without attachments.
                  </p>
                </div>
              </div>
            )}

            {/* Safety Report Specific Fields */}
            {activeType === "SAFETY_REPORT" && (
              <div className="space-y-3 p-3.5 rounded-2xl bg-[#FAF1F6]/70 border border-[#F1D6E2] text-xs">
                <div>
                  <label className="block font-semibold text-[#4A1535] mb-1">Report Title *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Streetlights out near East Gate / Harassment at bus stand"
                    className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#4A1535] mb-1">Category *</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                    >
                      <option value="Poor Lighting">Poor Lighting</option>
                      <option value="Suspicious Activity">Suspicious Activity</option>
                      <option value="Harassment">Harassment</option>
                      <option value="Unsafe Road">Unsafe Road</option>
                      <option value="Transport Issue">Transport Issue</option>
                      <option value="Safe Haven">Safe Haven</option>
                      <option value="Local update">Local update</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#4A1535] mb-1">
                      Approximate Location *
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#8B5B7D]" />
                      <input
                        type="text"
                        value={locationName}
                        onChange={(e) => setLocationName(e.target.value)}
                        placeholder="e.g. Salt Lake, Sector V / Park Street"
                        className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#4A1535] mb-1">
                    Incident Occurrence Time (if known)
                  </label>
                  <input
                    type="datetime-local"
                    value={incidentTime}
                    onChange={(e) => setIncidentTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                  />
                </div>
              </div>
            )}

            {/* News Share Specific Fields */}
            {activeType === "NEWS_SHARE" && (
              <div className="space-y-3 p-3.5 rounded-2xl bg-[#FAF1F6]/70 border border-[#F1D6E2] text-xs">
                <div>
                  <label className="block font-semibold text-[#4A1535] mb-1">Source URL *</label>
                  <div className="relative">
                    <Link className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#8B5B7D]" />
                    <input
                      type="url"
                      value={newsUrl}
                      onChange={(e) => setNewsUrl(e.target.value)}
                      onBlur={handleUrlBlur}
                      placeholder="https://example.com/news/safety-update"
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                      required
                    />
                  </div>
                  {isFetchingMeta && (
                    <span className="text-[10px] text-[#5C1D4A] mt-1 block animate-pulse">
                      Checking URL & retrieving metadata...
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#4A1535] mb-1">Headline</label>
                    <input
                      type="text"
                      value={newsTitle}
                      onChange={(e) => setNewsTitle(e.target.value)}
                      placeholder="Article headline"
                      className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#4A1535] mb-1">Publisher</label>
                    <input
                      type="text"
                      value={newsSource}
                      onChange={(e) => setNewsSource(e.target.value)}
                      placeholder="e.g. City Desk or The Telegraph"
                      className="w-full px-3 py-2 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Optional Location Toggle (for Discussion & News) */}
            {activeType !== "SAFETY_REPORT" && (
              <div className="p-3 rounded-2xl bg-[#FAF5F8] border border-[#F1D6E2] space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-[#4A1535] font-semibold">
                    <MapPin className="h-3.5 w-3.5 text-[#5C1D4A]" />
                    <span>Tag approximate locality</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeLocation}
                    onChange={(e) => setIncludeLocation(e.target.checked)}
                    className="accent-[#5C1D4A] h-4 w-4 cursor-pointer"
                  />
                </div>

                {includeLocation && (
                  <input
                    type="text"
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    placeholder="e.g. South Kolkata / Sector V"
                    className="w-full px-3 py-1.5 rounded-xl border border-[#F1D6E2] bg-white text-xs text-[#4A1535] focus:outline-none focus:border-[#5C1D4A]"
                  />
                )}
              </div>
            )}

            {/* Photo Previews Gallery & Alt Text */}
            {attachments.length > 0 && (
              <div className="space-y-3 pt-1">
                <div className="text-xs font-semibold text-[#4A1535] flex items-center justify-between">
                  <span>Attached Photos ({attachments.length}/5)</span>
                  <span className="text-[11px] text-[#8B5B7D]">Max 10MB each • Raster only</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="relative rounded-2xl border border-[#F1D6E2] overflow-hidden bg-[#FAF5F8] group"
                    >
                      <div className="h-28 w-full overflow-hidden bg-black/5 flex items-center justify-center relative">
                        <img
                          src={att.previewUrl}
                          alt={att.altText || att.fileName}
                          className="h-full w-full object-cover"
                        />
                        {att.isUploading && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white text-xs gap-1.5">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Uploading...</span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveAttachment(att.id)}
                          aria-label={`Remove photo ${att.fileName}`}
                          className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center transition cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="p-2 bg-white">
                        <input
                          type="text"
                          value={att.altText}
                          onChange={(e) => handleUpdateAltText(att.id, e.target.value)}
                          placeholder="Photo description / alt text..."
                          className="w-full px-2 py-1 rounded-lg border border-[#F1D6E2] text-[11px] text-[#4A1535] placeholder:text-[#8B5B7D] focus:outline-none focus:border-[#5C1D4A]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bottom row: Type selectors, Photo Upload Trigger, Submit button */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#F5E5EF]">
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => handleSelectType("DISCUSSION")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                activeType === "DISCUSSION" && isExpanded
                  ? "bg-[#FAF1F6] text-[#5C1D4A] border border-[#EDCFDD]"
                  : "text-[#7A4C6D] hover:bg-[#FAF1F6]/60"
              }`}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Discussion</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectType("SAFETY_REPORT")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                activeType === "SAFETY_REPORT" && isExpanded
                  ? "bg-[#FAF1F6] text-[#5C1D4A] border border-[#EDCFDD]"
                  : "text-[#7A4C6D] hover:bg-[#FAF1F6]/60"
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Safety report</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectType("NEWS_SHARE")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                activeType === "NEWS_SHARE" && isExpanded
                  ? "bg-[#FAF1F6] text-[#5C1D4A] border border-[#EDCFDD]"
                  : "text-[#7A4C6D] hover:bg-[#FAF1F6]/60"
              }`}
            >
              <Newspaper className="h-3.5 w-3.5" />
              <span>Share news</span>
            </button>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />

            {/* Photo Upload Button */}
            <button
              type="button"
              disabled={attachments.length >= 5}
              onClick={() => {
                if (!isApproved) {
                  onRequestMembership();
                  return;
                }
                setIsExpanded(true);
                fileInputRef.current?.click();
              }}
              title={
                !mediaConfig.isConfigured
                  ? "Cloud photo storage unconfigured"
                  : "Attach photo (JPEG, PNG, WebP)"
              }
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                attachments.length > 0
                  ? "bg-[#FAF1F6] text-[#5C1D4A] border border-[#EDCFDD]"
                  : "text-[#7A4C6D] hover:bg-[#FAF1F6]/60"
              } disabled:opacity-50`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Photo {attachments.length > 0 ? `(${attachments.length}/5)` : ""}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {isExpanded && (
              <button
                type="button"
                onClick={resetForm}
                className="px-3.5 py-1.5 text-xs text-[#7A4C6D] hover:text-[#4A1535] cursor-pointer"
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              disabled={isSubmitting || attachments.some((a) => a.isUploading)}
              onClick={() => {
                if (!isExpanded) setIsExpanded(true);
              }}
              className="px-5 py-2 rounded-full bg-[#5C1D4A] text-white text-xs font-semibold hover:bg-[#4A1535] transition-all shadow-xs flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <Send className="h-3 w-3" />
                  <span>Publish</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
