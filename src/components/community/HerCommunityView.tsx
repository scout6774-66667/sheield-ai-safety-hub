import { useState, useEffect } from "react";
import {
  MapPin,
  Bell,
  ChevronDown,
  Lock,
  Users,
  MessageSquare,
  Bookmark,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  Menu,
  Shield,
  Layers,
} from "lucide-react";
import {
  getHerCommunityHeaderData,
  getCommunityCircles,
  getLiveChatPreview,
} from "@/lib/her-community.server";
import { getSafetyNewsPreview } from "@/lib/safety-news.server";
import { CommunityGuidelinesModal } from "./CommunityGuidelinesModal";
import { CommunityMembershipModal } from "./CommunityMembershipModal";
import { CommunityModeratorModal } from "./CommunityModeratorModal";
import { CommunityPrivacyModal } from "./CommunityPrivacyModal";
import { CommunityBlockReportModal } from "./CommunityBlockReportModal";
import { CommunityPostComposer } from "./CommunityPostComposer";
import { CommunityFeedView } from "./CommunityFeedView";
import { CommunityChatRoomsView } from "./CommunityChatRoomsView";
import { CommunityGroupsView } from "./CommunityGroupsView";
import { CommunitySavedView } from "./CommunitySavedView";
import { CommunityCirclesCard } from "./CommunityCirclesCard";
import { CommunityLiveChatPreviewCard } from "./CommunityLiveChatPreviewCard";
import { SafetyNewsSidebarCard } from "./SafetyNewsSidebarCard";
import { CommunityPrivacySidebarCard } from "./CommunityPrivacySidebarCard";
import { CommunityView } from "../dashboard/CommunityView";
import { toast } from "sonner";

interface HerCommunityViewProps {
  dbUser: any;
  onNavigateSafetyNews?: () => void;
  onToggleMobileMenu?: () => void;
}

export function HerCommunityView({
  dbUser,
  onNavigateSafetyNews,
  onToggleMobileMenu,
}: HerCommunityViewProps) {
  const [showSafetyReportsMap, setShowSafetyReportsMap] = useState(false);
  // Master Header & Membership state
  const [headerData, setHeaderData] = useState<{
    userId: string;
    displayName: string;
    profileImage: string | null;
    locationCity: string;
    unreadNotifications: number;
    membershipStatus: "NOT_APPLIED" | "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
    isModerator: boolean;
    pendingApplicationsCount: number;
    statement?: string | null;
  }>({
    userId: dbUser?.id || "",
    displayName: dbUser?.full_name?.split(" ")[0] || "Member",
    profileImage: dbUser?.profile_image || null,
    locationCity: dbUser?.address_city || "Kolkata",
    unreadNotifications: dbUser?.notifications?.filter((n: any) => !n.read).length || 0,
    membershipStatus: "APPROVED", // fallback initial until loaded
    isModerator: dbUser?.role === "ADMIN" || dbUser?.role === "MODERATOR",
    pendingApplicationsCount: 0,
  });

  const [activeTab, setActiveTab] = useState<"FEED" | "CHAT" | "GROUPS" | "SAVED">("FEED");
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Circles & Live chat data
  const [circles, setCircles] = useState<any[]>([]);
  const [circlesLoading, setCirclesLoading] = useState(true);
  const [liveChatData, setLiveChatData] = useState<{ group: any; messages: any[] }>({
    group: null,
    messages: [],
  });
  const [liveChatLoading, setLiveChatLoading] = useState(true);

  // Safety news preview data
  const [newsPreview, setNewsPreview] = useState<any[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);

  // Selected chat room for deep navigation
  const [selectedCircleId, setSelectedCircleId] = useState<string | null>(null);

  // Modals state
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);
  const [membershipOpen, setMembershipOpen] = useState(false);
  const [moderatorOpen, setModeratorOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [blockReportOpen, setBlockReportOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<{
    type: "POST" | "COMMENT" | "MESSAGE" | "USER";
    id: string;
    name: string;
  }>({ type: "USER", id: "", name: "" });

  // Load Header and Membership data
  const loadHeader = async () => {
    try {
      const res = await getHerCommunityHeaderData();
      setHeaderData(res);
    } catch (err: any) {
      console.warn("Could not fetch community header data:", err);
    }
  };

  // Load Circles
  const loadCircles = async () => {
    setCirclesLoading(true);
    try {
      const res = await getCommunityCircles();
      if (res.success) {
        setCircles(res.circles);
      }
    } catch {
      // User may not be approved yet
    } finally {
      setCirclesLoading(false);
    }
  };

  // Load Live Chat Preview
  const loadLiveChat = async () => {
    setLiveChatLoading(true);
    try {
      const res = await getLiveChatPreview();
      if (res.success) {
        setLiveChatData({ group: res.group, messages: res.messages });
      }
    } catch {
      // User may not be approved yet
    } finally {
      setLiveChatLoading(false);
    }
  };

  // Load News Preview
  const loadNews = async () => {
    setNewsLoading(true);
    try {
      const res = await getSafetyNewsPreview();
      if (res.success) {
        setNewsPreview(res.articles);
      }
    } catch {
      // Handle gracefully
    } finally {
      setNewsLoading(false);
    }
  };

  useEffect(() => {
    loadHeader();
    loadCircles();
    loadLiveChat();
    loadNews();
  }, [refreshTrigger]);

  const triggerRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleOpenReportModal = (
    targetType: "POST" | "COMMENT" | "MESSAGE" | "USER",
    targetId: string,
    targetName: string,
  ) => {
    setReportTarget({ type: targetType, id: targetId, name: targetName });
    setBlockReportOpen(true);
  };

  const handleSelectCircleToChat = (circleId: string) => {
    setSelectedCircleId(circleId);
    setActiveTab("CHAT");
  };

  const isApproved = headerData.membershipStatus === "APPROVED" || headerData.isModerator;

  const initials = headerData.displayName
    ? headerData.displayName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "ME";

  return (
    <div className="w-full space-y-6">
      {/* 1. Header matching reference image */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Title & Subtitle */}
        <div className="flex items-center gap-3">
          {onToggleMobileMenu && (
            <button
              onClick={onToggleMobileMenu}
              className="p-2 -ml-2 rounded-lg hover:bg-[#FAF1F6] md:hidden cursor-pointer"
              title="Open menu"
            >
              <Menu className="h-5 w-5 text-[#5C1D4A]" />
            </button>
          )}
          <div>
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-[#4A1535] tracking-tight">
              Her Community
            </h1>
            <p className="text-xs md:text-sm text-[#7A4C6D] mt-1 font-sans">
              A private space to connect, share and support.
            </p>
          </div>
        </div>

        {/* Top Right Controls: Location, Notifications, User */}
        <div className="flex items-center gap-2.5 sm:gap-3 self-start md:self-auto">
          {/* Location Pill */}
          <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#F1D6E2] text-xs font-semibold text-[#4A1535] shadow-2xs">
            <MapPin className="h-3.5 w-3.5 text-[#5C1D4A]" />
            <span>{headerData.locationCity}</span>
          </div>

          {/* Unread Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => {
                if (headerData.unreadNotifications > 0) {
                  toast.info(`You have ${headerData.unreadNotifications} unread notification(s).`);
                } else {
                  toast.info("No unread notifications.");
                }
              }}
              className="h-9 w-9 rounded-full bg-white border border-[#F1D6E2] text-[#5C1D4A] flex items-center justify-center hover:bg-[#FAF1F6] transition shadow-2xs cursor-pointer"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
            </button>
            {headerData.unreadNotifications > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
            )}
          </div>

          {/* User Profile Pill */}
          <div
            onClick={() => setPrivacyOpen(true)}
            className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-white border border-[#F1D6E2] shadow-2xs cursor-pointer hover:bg-[#FAF1F6] transition"
          >
            <div className="h-7 w-7 rounded-full overflow-hidden bg-[#FAF1F6] text-[#5C1D4A] font-bold text-xs flex items-center justify-center border border-[#EDCFDD]">
              {headerData.profileImage ? (
                <img
                  src={headerData.profileImage}
                  alt={headerData.displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <span className="text-xs font-semibold text-[#4A1535] max-w-[100px] truncate">
              {headerData.displayName}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[#8B5B7D]" />
          </div>
        </div>
      </div>

      {/* 2. Women-Only Membership Announcement Banner matching reference image */}
      <div className="bg-[#FAF1F6] border border-[#EDCEE0] rounded-2xl md:rounded-3xl p-3 md:px-6 md:py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 md:gap-3 text-xs md:text-sm text-[#4A1535]">
          <div className="flex items-center gap-1.5 font-bold text-[#5C1D4A]">
            <Lock className="h-4 w-4" />
            <span>Women-only space</span>
          </div>
          <span className="text-[#8B5B7D] hidden sm:inline">|</span>
          <span className="text-xs text-[#7A4C6D]">
            {headerData.membershipStatus === "APPROVED"
              ? "Membership reviewed • Moderated conversations"
              : headerData.membershipStatus === "PENDING"
                ? "Membership application pending moderator review"
                : headerData.membershipStatus === "SUSPENDED"
                  ? "Access currently suspended"
                  : "Review required for full access to circles & chats"}
          </span>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* Moderator Access button if moderator */}
          {headerData.isModerator && (
            <button
              onClick={() => setModeratorOpen(true)}
              className="px-3 py-1.5 rounded-full bg-[#5C1D4A] text-white text-xs font-semibold hover:bg-[#4A1535] transition flex items-center gap-1.5 shadow-2xs"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Moderation ({headerData.pendingApplicationsCount})</span>
            </button>
          )}

          {/* Membership Apply / Status button if not approved */}
          {!isApproved && (
            <button
              onClick={() => setMembershipOpen(true)}
              className="px-3.5 py-1.5 rounded-full bg-[#5C1D4A] text-white text-xs font-semibold hover:bg-[#4A1535] transition shadow-2xs"
            >
              {headerData.membershipStatus === "PENDING" ? "Review Status" : "Apply for Access"}
            </button>
          )}

          {/* Safety Reports Map View Toggle */}
          <button
            onClick={() => setShowSafetyReportsMap(!showSafetyReportsMap)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition shadow-2xs flex items-center gap-1.5 cursor-pointer ${
              showSafetyReportsMap
                ? "bg-[#5C1D4A] text-white"
                : "bg-white border border-[#EDCEE0] text-[#5C1D4A] hover:bg-white/80"
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>{showSafetyReportsMap ? "Back to Her Community" : "Safety Reports Map"}</span>
          </button>

          {/* Community Guidelines Button matching reference image */}
          <button
            onClick={() => setGuidelinesOpen(true)}
            className="px-4 py-1.5 rounded-full bg-white border border-[#EDCEE0] text-xs font-semibold text-[#5C1D4A] hover:bg-white/80 transition cursor-pointer shadow-2xs"
          >
            Community guidelines
          </button>
        </div>
      </div>

      {/* 3. Community Navigation Tabs matching reference image */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          onClick={() => setActiveTab("FEED")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "FEED"
              ? "bg-[#5C1D4A] text-white shadow-xs"
              : "bg-white text-[#7A4C6D] border border-[#F1D6E2] hover:bg-[#FAF1F6]"
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Community Feed</span>
        </button>

        <button
          onClick={() => {
            if (!isApproved) {
              setMembershipOpen(true);
              return;
            }
            setActiveTab("CHAT");
          }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "CHAT"
              ? "bg-[#5C1D4A] text-white shadow-xs"
              : "bg-white text-[#7A4C6D] border border-[#F1D6E2] hover:bg-[#FAF1F6]"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          <span>Chat Rooms</span>
        </button>

        <button
          onClick={() => {
            if (!isApproved) {
              setMembershipOpen(true);
              return;
            }
            setActiveTab("GROUPS");
          }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "GROUPS"
              ? "bg-[#5C1D4A] text-white shadow-xs"
              : "bg-white text-[#7A4C6D] border border-[#F1D6E2] hover:bg-[#FAF1F6]"
          }`}
        >
          <Users className="h-4 w-4" />
          <span>My Groups</span>
        </button>

        <button
          onClick={() => {
            if (!isApproved) {
              setMembershipOpen(true);
              return;
            }
            setActiveTab("SAVED");
          }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === "SAVED"
              ? "bg-[#5C1D4A] text-white shadow-xs"
              : "bg-white text-[#7A4C6D] border border-[#F1D6E2] hover:bg-[#FAF1F6]"
          }`}
        >
          <Bookmark className="h-4 w-4" />
          <span>Saved</span>
        </button>
      </div>

      {/* 4. Tab Views: When in Safety Reports Map, Chat, Groups, or Saved tabs */}
      {showSafetyReportsMap ? (
        <div className="bg-white rounded-3xl p-6 border border-[#F1D6E2] shadow-xs">
          <CommunityView dbUser={dbUser} />
        </div>
      ) : activeTab === "CHAT" ? (
        <CommunityChatRoomsView
          circles={circles}
          selectedCircleId={selectedCircleId}
          onSelectCircle={(id) => setSelectedCircleId(id)}
          currentUser={{
            id: headerData.userId,
            displayName: headerData.displayName,
            profileImage: headerData.profileImage,
            isModerator: headerData.isModerator,
          }}
          onOpenReportModal={handleOpenReportModal}
          onRefreshCircles={loadCircles}
        />
      ) : activeTab === "GROUPS" ? (
        <CommunityGroupsView
          circles={circles}
          loading={circlesLoading}
          onCircleUpdated={loadCircles}
          onOpenChat={handleSelectCircleToChat}
          isApproved={isApproved}
        />
      ) : activeTab === "SAVED" ? (
        <CommunitySavedView />
      ) : (
        /* Master 3-Column Content Layout matching reference image */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Your circles & Live chat (~28% on desktop: lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-6">
            <CommunityCirclesCard
              circles={circles}
              loading={circlesLoading}
              onSelectCircle={handleSelectCircleToChat}
              onCircleUpdated={loadCircles}
              isApproved={isApproved}
            />

            <CommunityLiveChatPreviewCard
              group={liveChatData.group}
              messages={liveChatData.messages}
              loading={liveChatLoading}
              onOpenChat={(groupId) => {
                if (groupId) setSelectedCircleId(groupId);
                setActiveTab("CHAT");
              }}
            />
          </div>

          {/* CENTER COLUMN: Composer & Feed (~44% on desktop: lg:col-span-5 or 6) */}
          <div className="lg:col-span-6 space-y-5">
            <CommunityPostComposer
              currentUser={{
                id: headerData.userId,
                displayName: headerData.displayName,
                profileImage: headerData.profileImage,
              }}
              circles={circles.map((c) => ({ id: c.id, name: c.name }))}
              onPostCreated={triggerRefresh}
              onRequestMembership={() => setMembershipOpen(true)}
              isApproved={isApproved}
            />

            <CommunityFeedView
              currentUser={{
                id: headerData.userId,
                displayName: headerData.displayName,
                profileImage: headerData.profileImage,
                isModerator: headerData.isModerator,
              }}
              onOpenGuidelines={() => setGuidelinesOpen(true)}
              onOpenReportModal={handleOpenReportModal}
              refreshTrigger={refreshTrigger}
            />
          </div>

          {/* RIGHT COLUMN: Safety News & Privacy Card (~28% on desktop: lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-6">
            <SafetyNewsSidebarCard
              articles={newsPreview}
              loading={newsLoading}
              onViewAll={() => {
                if (onNavigateSafetyNews) {
                  onNavigateSafetyNews();
                } else {
                  window.location.href = "/safety-news";
                }
              }}
            />

            <CommunityPrivacySidebarCard
              onOpenPrivacySettings={() => setPrivacyOpen(true)}
              onOpenReportOrBlock={() => {
                setReportTarget({ type: "USER", id: "", name: "" });
                setBlockReportOpen(true);
              }}
            />
          </div>
        </div>
      )}

      {/* 5. Modals */}
      <CommunityGuidelinesModal isOpen={guidelinesOpen} onClose={() => setGuidelinesOpen(false)} />

      <CommunityMembershipModal
        isOpen={membershipOpen}
        onClose={() => setMembershipOpen(false)}
        currentStatus={headerData.membershipStatus}
        initialDisplayName={headerData.displayName}
        initialStatement={headerData.statement}
        onStatusUpdated={(newStatus, newName) => {
          setHeaderData((prev) => ({
            ...prev,
            membershipStatus: newStatus,
            displayName: newName,
          }));
          triggerRefresh();
        }}
      />

      {headerData.isModerator && (
        <CommunityModeratorModal
          isOpen={moderatorOpen}
          onClose={() => setModeratorOpen(false)}
          onApplicationReviewed={triggerRefresh}
        />
      )}

      <CommunityPrivacyModal
        isOpen={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
        currentDisplayName={headerData.displayName}
        onUpdated={(newDisplayName) => {
          setHeaderData((prev) => ({ ...prev, displayName: newDisplayName }));
          triggerRefresh();
        }}
      />

      <CommunityBlockReportModal
        isOpen={blockReportOpen}
        onClose={() => setBlockReportOpen(false)}
        defaultTargetType={reportTarget.type}
        defaultTargetId={reportTarget.id}
        defaultTargetName={reportTarget.name}
      />
    </div>
  );
}
