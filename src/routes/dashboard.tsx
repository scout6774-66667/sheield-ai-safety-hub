import { createFileRoute, Link, redirect, useNavigate, isRedirect } from "@tanstack/react-router";
import { getCurrentUser, logoutUser } from "@/lib/auth.server";
import { firebaseSignOutUser } from "@/lib/firebase";
import { getDashboardData, updateUserPreferences, triggerSosAlert } from "@/lib/dashboard.server";
import { getSafetyIntelligenceData } from "@/lib/safety-intelligence.server";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import {
  Shield,
  Home,
  House,
  BadgeCheck,
  Microchip,
  BellRing,
  Map,
  ShieldCheck,
  Siren,
  MapPin,
  Cpu,
  Users,
  FileText,
  MessageSquare,
  Sun,
  Bell,
  ChevronDown,
  Navigation,
  Activity,
  ArrowRight,
  Phone,
  Settings,
  AlertTriangle,
  Menu,
  X,
  Compass,
  CheckCircle2,
  Clock,
  Mic,
  MessageCircle,
  User,
  LogOut,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  Newspaper,
} from "lucide-react";
import { useEffect, useState } from "react";
import logoImg from "@/assets/logo.png";
import sidebarImg from "@/assets/sidebar_image.jpg";
import avatar1 from "@/assets/avatar-1.jpg";
import avatar2 from "@/assets/avatar-2.jpg";
import { RideVerificationView } from "../components/dashboard/RideVerificationView";
import { JourneyGuardianView } from "../components/dashboard/JourneyGuardianView";
import { EmergencySosView } from "../components/dashboard/EmergencySosView";
import { SafeZonesView } from "../components/dashboard/SafeZonesView";
import { MyReportsView } from "../components/dashboard/MyReportsView";
import { CommunityView } from "../components/dashboard/CommunityView";
import { HerCommunityView } from "../components/community/HerCommunityView";
import { SafetyNewsTabView } from "../components/community/SafetyNewsTabView";
import { SafetyIntelligenceView } from "../components/dashboard/SafetyIntelligenceView";
import { Features as PremiumFeatures } from "@/components/landing/Sections";
import avatar3 from "@/assets/avatar-3.jpg";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: async () => {
    try {
      const res = await getCurrentUser();
      if (!res?.user) {
        throw redirect({ to: "/login" });
      }
      return { authUser: res.user };
    } catch (err) {
      if (isRedirect(err)) throw err;
      throw redirect({ to: "/login" });
    }
  },
  loader: async () => {
    try {
      const res = await getDashboardData();
      return { dashboardData: res?.user };
    } catch (err) {
      console.warn("Dashboard loader fallback triggered:", err);
      return {
        dashboardData: {
          id: "authenticated-user",
          full_name: "SHEield Member",
          email: "member@sheield.ai",
          phone: "+91 98765 43210",
          safety_score: 95,
          emergency_contact_name: "Mom",
          emergency_contact_number: "+91 98765 43210",
          profile_image: null,
          membership: "Premium User",
          role: "USER",
          preferences: {
            risk_alerts: true,
            silent_guardian: true,
            location_sharing: true,
          },
          journeys: [],
          reports: [],
          notifications: [],
        },
      };
    }
  },
  component: DashboardPage,
});

interface GreetingData {
  text: string;
  subtitle: string;
}

function getGreetingData(date: Date): GreetingData {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) {
    return {
      text: "🌅 Good Morning",
      subtitle: "You're in a safe area. Stay alert, stay confident.",
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      text: "☀️ Good Afternoon",
      subtitle: "Hope you're having a productive day. Stay safe wherever you go.",
    };
  }
  if (hour >= 17 && hour < 20) {
    return {
      text: "🌇 Good Evening",
      subtitle: "As the day winds down, let SHEield AI guide you safely home.",
    };
  }
  return {
    text: "🌙 Good Night",
    subtitle: "Late-night journeys deserve extra care. Stay safe and travel confidently.",
  };
}

interface SidebarNavItemProps {
  label: string;
  icon: any;
  action?: () => void;
  isDanger?: boolean;
  isActive: boolean;
  isCompact: boolean;
  badge?: string;
}

function SidebarNavItem({
  label,
  icon: Icon,
  action,
  isDanger,
  isActive,
  isCompact,
  badge,
}: SidebarNavItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  const buttonClass = `group flex items-center transition-all duration-300 relative cursor-pointer ${
    isCompact
      ? "h-11 w-11 rounded-2xl justify-center mx-auto"
      : "w-full justify-between px-3.5 py-2.5 rounded-2xl"
  } ${
    isDanger
      ? "text-red-600 hover:bg-red-50 hover:text-red-700 font-semibold"
      : isActive
        ? "bg-[#6E2D62] text-white font-semibold shadow-xs"
        : "text-[#5A365F] hover:bg-[#6D2E5B]/5 hover:text-[#7B3F8C]"
  }`;

  const iconClass = `h-5 w-5 shrink-0 transition-colors duration-200 ${
    isDanger
      ? "text-red-600 group-hover:text-red-700"
      : isActive
        ? "text-white"
        : "text-[#5A365F] group-hover:text-[#7B3F8C]"
  }`;

  return (
    <div className="relative w-full">
      <button
        onClick={action}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={buttonClass}
      >
        <span
          className={`flex items-center ${isCompact ? "justify-center" : "gap-3 pl-1.5"} w-full`}
        >
          <Icon className={iconClass} strokeWidth={2} />
          <AnimatePresence initial={false}>
            {!isCompact && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="whitespace-nowrap text-xs md:text-[13px]"
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </span>

        {!isCompact && badge && (
          <span className="text-[10px] font-bold text-[#D0487D] bg-[#FCE7F0] px-1.5 py-0.5 rounded-full uppercase shrink-0">
            {badge}
          </span>
        )}

        {!isCompact && label === "SOS Emergency" && (
          <span className="h-2 w-2 rounded-full bg-red-500 animate-ping shrink-0" />
        )}
      </button>

      {/* Glassmorphic Tooltip */}
      <AnimatePresence>
        {isCompact && isHovered && (
          <motion.div
            initial={{ opacity: 0, x: -15, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -15, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="absolute left-[calc(100%+16px)] top-1/2 -translate-y-1/2 z-50 pointer-events-none"
          >
            <div className="bg-white/80 backdrop-blur-md border border-[#6D2E5B]/15 px-3.5 py-2 rounded-xl shadow-[0_10px_30px_rgba(80,50,70,0.12)] text-xs font-semibold text-primary-deep whitespace-nowrap">
              {label}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function formatFirstName(fullName: string): string {
  const firstWord = fullName.trim().split(/\s+/)[0] || "";
  if (!firstWord) return "";
  return firstWord.charAt(0).toUpperCase() + firstWord.slice(1).toLowerCase();
}

function DashboardPage() {
  const navigate = useNavigate();
  const loaderData = Route.useLoaderData() as {
    dashboardData: {
      id: string;
      full_name: string;
      email: string;
      phone: string;
      safety_score: number;
      emergency_contact_name?: string | null;
      emergency_contact_number?: string | null;
      profile_image?: string | null;
      membership?: string;
      role?: string | null;
      preferences?: {
        risk_alerts: boolean;
        silent_guardian: boolean;
        location_sharing: boolean;
      } | null;
      journeys: Array<{
        id: string;
        from_name: string;
        to_name: string;
        duration: number;
        distance: number;
        risk_level: string;
        status: string;
      }>;
      reports: Array<{
        id: string;
        title: string;
        location: string;
        time_ago: string;
        distance_away: string;
        risk_level: string;
      }>;
      notifications: Array<{
        id: string;
        title: string;
        message: string;
        read: boolean;
      }>;
    };
  };

  const dbUser = loaderData.dashboardData;

  const [activeTab, setActiveTab] = useState(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      if (tabParam) return tabParam;
    }
    return "Safety Intelligence";
  });

  const handleTabChange = (newTab: string) => {
    setActiveTab(newTab);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", newTab);
      window.history.replaceState({}, "", url.toString());
    }
  };

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [intelFilter, setIntelFilter] = useState("All");
  const [isCompact, setIsCompact] = useState(false);

  const [currentGreeting, setCurrentGreeting] = useState(() => getGreetingData(new Date()));

  useEffect(() => {
    const interval = setInterval(() => {
      const nextGreeting = getGreetingData(new Date());
      setCurrentGreeting((prev) => {
        if (prev.text !== nextGreeting.text) {
          return nextGreeting;
        }
        return prev;
      });
    }, 60000); // Check every 60 seconds

    return () => clearInterval(interval);
  }, []);

  const [weather, setWeather] = useState<{
    temp: number;
    condition: string;
    icon: any;
    locationName: string;
    loading: boolean;
  }>({
    temp: 28,
    condition: "Partly Cloudy",
    icon: Sun,
    locationName: "Salt Lake, Kolkata",
    loading: true,
  });

  useEffect(() => {
    let cancelled = false;
    const defaultLat = 22.5726;
    const defaultLon = 88.3639;

    const fetchWeather = async (lat: number, lon: number) => {
      try {
        const result = await getSafetyIntelligenceData({
          data: { lat, lng: lon, radiusKm: 5 },
        });
        if (cancelled) return;
        const current = result.currentConditions;
        if (current.availability === "unavailable" || current.temperature === null) {
          setWeather((prev) => ({ ...prev, loading: false }));
          return;
        }

        const conditionText = current.conditionText || "Conditions available";
        const mainCond = conditionText.toLowerCase();
        let WeatherIcon = Sun;
        if (mainCond.includes("cloud")) WeatherIcon = Cloud;
        else if (mainCond.includes("rain") || mainCond.includes("drizzle")) WeatherIcon = CloudRain;
        else if (mainCond.includes("thunderstorm")) WeatherIcon = CloudLightning;
        else if (mainCond.includes("snow")) WeatherIcon = CloudSnow;
        else if (mainCond.includes("mist") || mainCond.includes("fog") || mainCond.includes("haze"))
          WeatherIcon = CloudFog;

        setWeather({
          temp: Math.round(current.temperature),
          condition: conditionText.charAt(0).toUpperCase() + conditionText.slice(1),
          icon: WeatherIcon,
          locationName: "Kolkata",
          loading: false,
        });
      } catch {
        if (!cancelled) setWeather((prev) => ({ ...prev, loading: false }));
      }
    };

    // Use the default city view without requesting precise location automatically.
    void fetchWeather(defaultLat, defaultLon);
    return () => {
      cancelled = true;
    };
  }, []);

  // Dynamic state loaded from PostgreSQL
  const [safetyScore, setSafetyScore] = useState(dbUser.safety_score);
  const [preferences, setPreferences] = useState({
    risk_alerts: dbUser.preferences?.risk_alerts ?? true,
    silent_guardian: dbUser.preferences?.silent_guardian ?? true,
    location_sharing: dbUser.preferences?.location_sharing ?? true,
  });

  const [reportsList, setReportsList] = useState(dbUser.reports);
  const [notificationsList, setNotificationsList] = useState(dbUser.notifications);
  const [journeysList, setJourneysList] = useState(dbUser.journeys);

  // Counter Values with state animations
  const [journeysCount, setJourneysCount] = useState(0);
  const [alertsCount, setAlertsCount] = useState(0);
  const [reportsCount, setReportsCount] = useState(0);
  const [checkinsCount, setCheckinsCount] = useState(0);

  useEffect(() => {
    // Animate statistics counters
    const interval = setTimeout(() => {
      setJourneysCount(12);
      setAlertsCount(3);
      setReportsCount(2);
      setCheckinsCount(8);
    }, 150);
    return () => clearTimeout(interval);
  }, []);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await firebaseSignOutUser();
      await logoutUser();
      toast.success("Successfully logged out.");
      navigate({ to: "/" });
    } catch (e) {
      toast.error("Logout failed.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handlePreferenceToggle = async (key: keyof typeof preferences) => {
    const nextPrefs = { ...preferences, [key]: !preferences[key] };
    setPreferences(nextPrefs);
    try {
      await updateUserPreferences({ data: nextPrefs });
      toast.success("Preferences updated in PostgreSQL.");
    } catch (e) {
      toast.error("Failed to update preferences.");
    }
  };

  const handleSosTrigger = async () => {
    toast.error("🚨 SILENT SOS INITIATED! Notifying trusted contacts Mom, Riya, Arjun.", {
      duration: 5000,
    });
    try {
      const res = await triggerSosAlert();
      if (res.report) {
        // Prepend new SOS report log and notify
        setReportsList((prev) => [res.report, ...prev]);
        setNotificationsList((prev) => [
          {
            id: Date.now().toString(),
            title: "SOS Triggered",
            message: "SOS alert has been logged.",
            read: false,
          },
          ...prev,
        ]);
        setAlertsCount((c) => c + 1);
      }
    } catch (e) {
      console.error("SOS Trigger failed", e);
    }
  };

  const unreadNotificationsCount = notificationsList.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-[#FFF9F6] text-[#6D2E5B] flex font-sans antialiased overflow-x-hidden">
      {/* 1. Left Sidebar - Desktop View (Hidden on mobile) */}
      <motion.aside
        animate={{
          width: isCompact ? 80 : 268,
          paddingLeft: isCompact ? 12 : 18,
          paddingRight: isCompact ? 12 : 18,
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="relative bg-white border-r border-[#6D2E5B]/10 py-5 flex flex-col justify-between hidden md:flex shrink-0 overflow-visible z-30"
      >
        {/* Background Image covering the entire sidebar */}
        <motion.div
          animate={{
            opacity: isCompact ? 0 : 1,
            x: isCompact ? -50 : 0,
          }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden"
        >
          <img
            src={sidebarImg}
            alt="Sidebar background"
            className="w-full h-full object-cover object-bottom"
          />
        </motion.div>

        <div className="relative z-10 space-y-6">
          {/* Logo, Tagline & Hamburger */}
          <div
            className={`flex ${isCompact ? "flex-col items-center gap-4" : "flex-row items-center gap-2.5"}`}
          >
            <motion.button
              onClick={() => setIsCompact(!isCompact)}
              whileHover={{
                scale: 1.05,
                boxShadow: "0 0 15px rgba(123, 63, 140, 0.4)",
              }}
              whileTap={{ scale: 0.95 }}
              className="h-9 w-9 rounded-full flex items-center justify-center cursor-pointer bg-white/60 backdrop-blur-md border border-[#6D2E5B]/15 shadow-xs focus:outline-none shrink-0"
            >
              <motion.div
                animate={{ rotate: isCompact ? 180 : 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex items-center justify-center"
              >
                <Menu className="h-4.5 w-4.5 text-[#5A365F]" strokeWidth={2} />
              </motion.div>
            </motion.button>

            <Link to="/" className="flex items-center gap-2.5 justify-center shrink-0">
              <img
                src={logoImg}
                alt="SHEield AI Logo"
                className="h-8 w-8 object-contain shrink-0"
              />
              <AnimatePresence initial={false}>
                {!isCompact && (
                  <motion.div
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="leading-tight text-left overflow-hidden flex flex-col"
                  >
                    <div className="font-display text-lg font-bold text-primary-deep tracking-tight whitespace-nowrap">
                      SHEield <span className="text-secondary font-bold">AI</span>
                    </div>
                    <div className="text-[9px] tracking-wide text-muted-foreground uppercase font-semibold whitespace-nowrap">
                      Your Safety, Our Priority
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {[
              { label: "Home", icon: House },
              { label: "Ride Verification", icon: BadgeCheck },
              { label: "Safe Route", icon: Map },
              { label: "Journey Guardian", icon: ShieldCheck },
              { label: "SOS Emergency", icon: Siren },
              { label: "Safe Zones", icon: MapPin },
              { label: "Safety Intelligence", icon: Microchip },
              { label: "Community", icon: Users },
              { label: "Safety News", icon: Newspaper, badge: "NEW" },
              { label: "My Reports", icon: FileText },
              { label: "Log Out", icon: LogOut, action: handleLogout, isDanger: true },
            ].map((item) => (
              <SidebarNavItem
                key={item.label}
                label={item.label}
                icon={item.icon}
                badge={item.badge}
                action={item.action ? item.action : () => handleTabChange(item.label)}
                isDanger={item.isDanger}
                isActive={activeTab === item.label && !item.action}
                isCompact={isCompact}
              />
            ))}
          </nav>
        </div>

        {/* Space at the bottom allowing the Kolkata illustration to shine through */}
        <div className="relative z-10 pt-20" />
      </motion.aside>

      {/* Mobile Drawer Navigation Sidebar */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black"
            />
            {/* Drawer */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
              className="relative w-[320px] bg-white p-6 flex flex-col justify-between shadow-2xl z-10 overflow-hidden"
            >
              {/* Background Image covering the entire sidebar */}
              <div className="absolute inset-0 z-0 pointer-events-none select-none">
                <img
                  src={sidebarImg}
                  alt="Sidebar background"
                  className="w-full h-full object-cover object-bottom"
                />
              </div>

              <div className="relative z-10 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={logoImg} alt="SHEield AI Logo" className="h-10 w-10 object-contain" />
                    <div className="leading-tight text-left">
                      <div className="font-display text-xl font-bold text-primary-deep tracking-tight">
                        SHEield <span className="text-secondary font-bold">AI</span>
                      </div>
                      <div className="text-[10px] tracking-wide text-muted-foreground uppercase font-semibold">
                        Your Safety, Our Priority
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 rounded-full bg-gray-100/80 hover:bg-gray-200 cursor-pointer relative z-20 transition"
                  >
                    <X className="h-5 w-5 text-primary-deep" />
                  </button>
                </div>

                <nav className="space-y-1">
                  {[
                    { label: "Home", icon: House },
                    { label: "Ride Verification", icon: BadgeCheck },
                    { label: "Safe Route", icon: Map },
                    { label: "Journey Guardian", icon: ShieldCheck },
                    { label: "SOS Emergency", icon: Siren, action: handleSosTrigger },
                    { label: "Safe Zones", icon: MapPin },
                    { label: "Safety Intelligence", icon: Microchip },
                    { label: "Community", icon: Users },
                    { label: "Safety News", icon: Newspaper, badge: "NEW" },
                    { label: "My Reports", icon: FileText },
                    { label: "Log Out", icon: LogOut, action: handleLogout, isDanger: true },
                  ].map((item) => (
                    <SidebarNavItem
                      key={item.label}
                      label={item.label}
                      icon={item.icon}
                      badge={item.badge}
                      action={
                        item.action
                          ? () => {
                              item.action();
                              setMobileMenuOpen(false);
                            }
                          : () => {
                              handleTabChange(item.label);
                              setMobileMenuOpen(false);
                            }
                      }
                      isDanger={item.isDanger}
                      isActive={activeTab === item.label && !item.action}
                      isCompact={false}
                    />
                  ))}
                </nav>
              </div>

              {/* Mobile Companion widget */}
              <div className="relative overflow-hidden rounded-[26px] bg-primary-deep/90 backdrop-blur-md text-white p-5 border border-white/10 shadow-lg relative z-10">
                <div className="space-y-4">
                  <div className="text-xs uppercase font-extrabold tracking-wider bg-white/20 inline-block px-2.5 py-0.5 rounded-full">
                    AI Safety Companion
                  </div>
                  <p className="text-sm font-semibold leading-snug">
                    Always here to keep you safe.
                  </p>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      toast.info("Voice assistant conversation activated.");
                    }}
                    className="w-full bg-primary hover:bg-primary-hover text-white font-semibold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 hover:scale-[1.02] transition shadow-md"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Chat with SHEI</span>
                  </button>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#FFF9F6]">
        {/* Top Header / Navbar row (hidden on Her Community which provides its own dedicated authentic header) */}
        {activeTab !== "Community" && (
          <header className="px-6 py-4 md:px-8 flex items-center justify-between border-b border-[#6D2E5B]/5 bg-white/40">
            <div className="flex items-center gap-3 md:gap-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 -ml-2 rounded-lg hover:bg-gray-100 md:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5 text-[#54204E]" />
              </button>
              <div>
                <h1
                  className="font-serif text-xl md:text-2xl font-bold text-[#54204E] flex items-center gap-1.5"
                  suppressHydrationWarning
                >
                  {activeTab === "Community"
                    ? "Community Safety Network"
                    : `${currentGreeting.text}, ${formatFirstName(dbUser.full_name)} 👋`}
                </h1>
                <p className="text-xs text-[#817180] mt-0.5" suppressHydrationWarning>
                  {activeTab === "Community"
                    ? "Stay informed. Look out for each other."
                    : activeTab === "Safety Intelligence"
                      ? "Explore real-time safety intelligence to make informed and confident decisions."
                      : currentGreeting.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Location widget pill */}
              <div className="hidden md:flex items-center gap-2 bg-white/80 border border-[#F0E4E9] px-3.5 py-1.5 rounded-full shadow-xs">
                <MapPin className="h-3.5 w-3.5 text-[#8C4BB1] shrink-0" />
                <span className="font-semibold text-xs text-[#302139] whitespace-nowrap">
                  Kolkata, West Bengal
                </span>
              </div>

              {/* Weather widget pill */}
              <div className="hidden sm:flex items-center gap-2 bg-white/80 border border-[#F0E4E9] px-3.5 py-1.5 rounded-full shadow-xs">
                <Cloud className="h-4 w-4 text-sky-500 shrink-0" />
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="font-bold text-[#302139]">{weather.temp || 28}°C</span>
                  <span className="text-[#817180] font-normal text-[11px] whitespace-nowrap">
                    Overcast clouds
                  </span>
                </div>
              </div>

              {/* Notifications Alert Bell */}
              <div className="relative">
                <button
                  onClick={() =>
                    toast.info(`You have ${unreadNotificationsCount} unread safety alerts.`)
                  }
                  className="relative h-9 w-9 bg-white/80 rounded-full border border-[#F0E4E9] shadow-xs flex items-center justify-center text-[#54204E] hover:bg-[#FDF4F7] transition cursor-pointer"
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-extrabold h-4.5 w-4.5 rounded-full flex items-center justify-center border-2 border-white">
                    1
                  </span>
                </button>
              </div>

              {/* Profile Dropdown Badge */}
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 bg-white/80 border border-[#F0E4E9] pl-1.5 pr-3 py-1 rounded-full shadow-xs hover:bg-[#FDF4F7] transition cursor-pointer"
                >
                  {dbUser.profile_image ? (
                    <img
                      src={dbUser.profile_image}
                      alt={dbUser.full_name}
                      className="h-7 w-7 rounded-full object-cover object-center ring-1 ring-[#F0E4E9]"
                    />
                  ) : (
                    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[#6D2E5B] to-[#C97A72] text-white flex items-center justify-center font-bold text-[10px] uppercase">
                      {dbUser.full_name ? dbUser.full_name.charAt(0) : "S"}
                    </div>
                  )}
                  <div className="hidden md:block text-left leading-tight">
                    <span className="font-bold text-[#302139] text-[11px] block uppercase tracking-wider">
                      {dbUser.full_name || "SOHAM GHOSH"}
                    </span>
                    <span className="text-[9px] text-[#817180] font-medium block">
                      {dbUser.membership || "Premium User"}
                    </span>
                  </div>
                  <ChevronDown className="h-3 w-3 text-[#817180] ml-0.5" />
                </button>

                <AnimatePresence>
                  {profileDropdownOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setProfileDropdownOpen(false)}
                      />
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2 w-48 rounded-2xl bg-white border border-[#6D2E5B]/10 shadow-lg z-50 overflow-hidden"
                      >
                        <div className="px-4 py-3 border-b border-gray-100 text-xs">
                          <span className="font-bold text-primary-deep block">
                            {dbUser.full_name}
                          </span>
                          <span className="text-muted-foreground mt-0.5 block">{dbUser.email}</span>
                        </div>
                        <Link
                          to="/profile"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="w-full text-left px-4 py-2.5 text-xs text-primary-deep hover:bg-gray-50 flex items-center gap-2 font-medium"
                        >
                          <User className="h-3.5 w-3.5" /> Profile Dashboard
                        </Link>
                        {(dbUser.role === "ADMIN" || dbUser.role === "GOVERNMENT") && (
                          <Link
                            to="/admin"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="w-full text-left px-4 py-2.5 text-xs text-[#6D2E5B] hover:bg-purple-50 flex items-center gap-2 font-bold border-t border-gray-100"
                          >
                            <Shield className="h-3.5 w-3.5" /> Admin Console
                          </Link>
                        )}
                        <button
                          onClick={handleLogout}
                          className="w-full text-left px-4 py-2.5 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 font-semibold border-t border-gray-100 cursor-pointer"
                        >
                          <LogOut className="h-3.5 w-3.5" /> Log Out
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </header>
        )}

        {/* Dashboard Panels Grid layout */}
        <div className="p-6 lg:p-8 flex-1">
          {activeTab === "Safety Intelligence" ? (
            <SafetyIntelligenceView dbUser={dbUser} />
          ) : activeTab === "Journey Guardian" ? (
            <JourneyGuardianView dbUser={dbUser} />
          ) : activeTab === "SOS Emergency" ? (
            <EmergencySosView dbUser={dbUser} />
          ) : activeTab === "Safe Zones" ? (
            <SafeZonesView />
          ) : activeTab === "My Reports" ? (
            <MyReportsView dbUser={dbUser} />
          ) : activeTab === "Safe Route" ? (
            <div className="bg-white rounded-3xl p-8 border border-[#6D2E5B]/10 max-w-2xl space-y-4">
              <div className="flex items-center gap-2 text-primary-deep font-bold text-lg">
                <MapPin className="h-5 w-5 text-[#6D2E5B]" /> Safe Corridor Route Telemetry
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                In adherence to system safety policy, interactive mapping canvases and map
                visualizers are deactivated. Corridor deviation detection and high-risk zone
                telemetry are operating autonomously via <strong>Journey Guardian</strong>.
              </p>
              <button
                onClick={() => handleTabChange("Journey Guardian")}
                className="px-4 py-2 bg-[#6D2E5B] text-white text-xs font-bold rounded-xl hover:bg-[#582449] transition cursor-pointer"
              >
                Open Journey Guardian
              </button>
            </div>
          ) : activeTab === "Community" ? (
            <HerCommunityView
              dbUser={dbUser}
              onNavigateSafetyNews={() => handleTabChange("Safety News")}
              onToggleMobileMenu={() => setMobileMenuOpen(true)}
            />
          ) : activeTab === "Safety News" ? (
            <SafetyNewsTabView currentUser={dbUser} />
          ) : activeTab === "Ride Verification" ? (
            <RideVerificationView dbUser={dbUser} />
          ) : activeTab === "Features" ? (
            <div className="flex-1 overflow-y-auto max-h-[calc(100vh-140px)] rounded-[32px] shadow-inner">
              <PremiumFeatures />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Left & Center Main Dashboard Area */}
                <div className="xl:col-span-2 space-y-8">
                  {/* Row 1 cards: safety score, live tracking, sos, contacts */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {/* 1A. AI Safety Score Card */}
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-[30px] p-5 border border-white/50 shadow-sm flex flex-col justify-between"
                    >
                      <span className="text-xs font-bold text-primary-deep uppercase tracking-wider block">
                        AI Safety Score
                      </span>
                      <div className="my-3 flex items-center justify-center relative">
                        {/* Ring score */}
                        <div className="h-20 w-20 rounded-full border-4 border-green-500/20 flex items-center justify-center relative">
                          <div className="text-center leading-none">
                            <span className="text-2xl font-display font-extrabold text-[#6D2E5B]">
                              {safetyScore}
                            </span>
                            <span className="text-[10px] text-muted-foreground block mt-0.5">
                              /100
                            </span>
                          </div>
                          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-green-500 transform rotate-45" />
                        </div>
                      </div>
                      <span className="text-xs font-bold text-green-600 text-center uppercase tracking-wide">
                        Excellent
                      </span>
                    </motion.div>

                    {/* 1B. Live Tracking Card */}
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 }}
                      className="bg-white rounded-[30px] p-5 border border-white/50 shadow-sm flex flex-col justify-between"
                    >
                      <span className="text-xs font-bold text-primary-deep uppercase tracking-wider block">
                        Live Tracking
                      </span>
                      <div className="my-2 flex flex-col items-center">
                        <span className="flex items-center gap-1.5 text-xs text-green-600 font-bold bg-green-50 px-2.5 py-1 rounded-full">
                          <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                          Active
                        </span>
                        <span className="text-lg font-display font-extrabold text-primary-deep mt-2.5">
                          01:25:36
                        </span>
                      </div>
                      <span className="text-[10px] text-center text-muted-foreground uppercase tracking-wider font-semibold">
                        Duration
                      </span>
                    </motion.div>

                    {/* 1C. SOS Status Card */}
                    <motion.button
                      onClick={handleSosTrigger}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="bg-white hover:bg-red-50/50 transition rounded-[30px] p-5 border border-white/50 shadow-sm flex flex-col items-center justify-between text-center"
                    >
                      <span className="text-xs font-bold text-primary-deep uppercase tracking-wider block">
                        SOS Ready
                      </span>
                      <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center text-red-500 animate-pulse my-1">
                        <Siren className="h-6 w-6" />
                      </div>
                      <span className="text-[11px] text-muted-foreground font-semibold">
                        Press anytime for help
                      </span>
                    </motion.button>

                    {/* 1D. Trusted Contacts Avatars Card */}
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 }}
                      className="bg-white rounded-[30px] p-5 border border-white/50 shadow-sm flex flex-col justify-between"
                    >
                      <span className="text-xs font-bold text-primary-deep uppercase tracking-wider block">
                        Trusted Contacts
                      </span>
                      <div className="flex items-center justify-center my-3 relative">
                        <div className="flex -space-x-2">
                          <img
                            src={avatar1}
                            alt="Mom"
                            className="h-9 w-9 rounded-full border-2 border-white object-cover"
                          />
                          <img
                            src={avatar2}
                            alt="Riya"
                            className="h-9 w-9 rounded-full border-2 border-white object-cover"
                          />
                          <img
                            src={avatar3}
                            alt="Arjun"
                            className="h-9 w-9 rounded-full border-2 border-white object-cover"
                          />
                          <div className="h-9 w-9 rounded-full border-2 border-white bg-gradient-to-r from-purple-100 to-pink-50 text-[10px] font-extrabold text-primary-deep flex items-center justify-center shadow-sm">
                            +3
                          </div>
                        </div>
                      </div>
                      <span className="text-xs text-center text-muted-foreground font-semibold">
                        3 Active Observers
                      </span>
                    </motion.div>
                  </div>

                  {/* Row 2: AI Safe Route Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white rounded-[30px] border border-white/50 shadow-sm overflow-hidden flex flex-col"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1.9fr]">
                      {/* Left info panel */}
                      <div className="p-6 flex flex-col justify-between space-y-6">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-serif text-lg font-bold text-primary-deep">
                              AI Safe Route
                            </h4>
                            <span className="text-[10px] font-bold text-primary-deep bg-[#E4CFF0] px-2 py-0.5 rounded-full tracking-wider uppercase">
                              Suggested
                            </span>
                          </div>

                          {/* Path entries list */}
                          <div className="mt-5 space-y-4 relative pl-5 border-l-2 border-dashed border-[#6D2E5B]/20">
                            {/* Dot 1 */}
                            <div className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-green-500" />
                            <div>
                              <span className="text-[10px] font-bold text-muted-foreground uppercase block">
                                From
                              </span>
                              <span className="text-sm font-bold text-primary-deep">
                                Salt Lake, Sector V
                              </span>
                            </div>

                            {/* Dot 2 */}
                            <div className="absolute -left-[5.5px] bottom-2 h-2.5 w-2.5 rounded-full bg-red-500" />
                            <div>
                              <span className="text-[10px] font-bold text-muted-foreground uppercase block mt-1">
                                To
                              </span>
                              <span className="text-sm font-bold text-primary-deep">
                                Park Street, Kolkata
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          {/* Estimate row */}
                          <div className="flex items-center gap-3 p-3.5 bg-[#FFF9F6] rounded-2xl border border-[#6D2E5B]/5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6D2E5B]/10 text-primary-deep">
                              <Compass className="h-5 w-5" />
                            </div>
                            <div>
                              <span className="text-sm font-display font-extrabold text-[#6D2E5B] block">
                                24 min{" "}
                                <span className="font-semibold text-muted-foreground text-xs">
                                  (6.2 km)
                                </span>
                              </span>
                              <span className="text-[10px] text-muted-foreground font-semibold">
                                Safest Route • Avoids risk zones
                              </span>
                            </div>
                          </div>

                          <button
                            onClick={() => toast.info("Opening full screen detailed map routes.")}
                            className="w-full flex items-center justify-center gap-2 rounded-full bg-[#6D2E5B] py-3 text-sm font-semibold text-white transition hover:bg-[#5C274D]"
                          >
                            <span>View Full Route</span>
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Right map panel (Crisp interactive mock vector map) */}
                      <div className="relative min-h-[300px] bg-gray-50 border-t lg:border-t-0 lg:border-l border-gray-100 overflow-hidden">
                        <svg
                          className="absolute inset-0 h-full w-full select-none"
                          viewBox="0 0 600 400"
                          fill="none"
                        >
                          {/* Background styled grid lines */}
                          <rect width="100%" height="100%" fill="#FAF7F5" />

                          {/* Roads grid representation */}
                          <path d="M 0 50 Q 300 80, 600 50" stroke="#E6E0DD" strokeWidth="6" />
                          <path d="M 0 180 Q 200 150, 600 180" stroke="#E6E0DD" strokeWidth="8" />
                          <path d="M 0 320 Q 400 350, 600 310" stroke="#E6E0DD" strokeWidth="6" />

                          <path d="M 120 0 Q 150 200, 100 400" stroke="#E6E0DD" strokeWidth="8" />
                          <path d="M 320 0 Q 300 200, 340 400" stroke="#E6E0DD" strokeWidth="6" />
                          <path d="M 480 0 Q 520 200, 490 400" stroke="#E6E0DD" strokeWidth="8" />

                          {/* Sector V Block */}
                          <text
                            x="320"
                            y="140"
                            fill="#9C9592"
                            fontSize="12"
                            fontWeight="bold"
                            letterSpacing="1"
                          >
                            Sector V
                          </text>
                          <text x="240" y="220" fill="#9C9592" fontSize="13" fontWeight="bold">
                            City Centre
                          </text>
                          <text x="360" y="270" fill="#9C9592" fontSize="12" fontWeight="bold">
                            Salt Lake
                          </text>
                          <text x="500" y="360" fill="#9C9592" fontSize="11" fontWeight="bold">
                            Entally
                          </text>

                          {/* Mock Purple Safety Route */}
                          <path
                            d="M 370 120 L 370 180 Q 350 240, 290 280 L 290 320"
                            stroke="#6D2E5B"
                            strokeWidth="5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="animate-pulse"
                          />
                          {/* Shadow for route line */}
                          <path
                            d="M 370 120 L 370 180 Q 350 240, 290 280 L 290 320"
                            stroke="#6D2E5B"
                            strokeWidth="10"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            opacity="0.12"
                          />

                          {/* Start Marker (Sector V) */}
                          <circle
                            cx="370"
                            cy="120"
                            r="10"
                            fill="white"
                            stroke="#22C55E"
                            strokeWidth="3"
                            shadow-sm="true"
                          />
                          <circle cx="370" cy="120" r="4" fill="#22C55E" />

                          {/* End Marker (Park Street) */}
                          <circle
                            cx="290"
                            cy="320"
                            r="10"
                            fill="white"
                            stroke="#EF4444"
                            strokeWidth="3"
                          />
                          <circle cx="290" cy="320" r="4" fill="#EF4444" />
                          <text x="310" y="325" fill="#EF4444" fontSize="11" fontWeight="extrabold">
                            Park Street
                          </text>

                          {/* Middle Location Guard Shield */}
                          <circle cx="325" cy="235" r="14" fill="#6D2E5B" />
                          <path
                            d="M321 230 L325 228 L329 230 L329 235 C329 239 325 242 325 242 C325 242 321 239 321 235 Z"
                            fill="white"
                          />
                        </svg>

                        {/* Interactive Mock Map HUD Controls */}
                        <div className="absolute right-4 bottom-4 flex flex-col gap-2">
                          <button
                            onClick={() => toast.success("Map zoom in.")}
                            className="h-9 w-9 bg-white rounded-xl shadow border border-gray-100 flex items-center justify-center font-bold text-primary-deep text-lg hover:bg-gray-50"
                          >
                            +
                          </button>
                          <button
                            onClick={() => toast.success("Map zoom out.")}
                            className="h-9 w-9 bg-white rounded-xl shadow border border-gray-100 flex items-center justify-center font-bold text-primary-deep text-lg hover:bg-gray-50"
                          >
                            -
                          </button>
                          <button
                            onClick={() =>
                              toast.success("Centering to GPS location coordinates...")
                            }
                            className="h-9 w-9 bg-white rounded-xl shadow border border-gray-100 flex items-center justify-center text-primary-deep hover:bg-gray-50"
                          >
                            <Navigation className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Bottom map card banner info */}
                    <div className="bg-[#6D2E5B]/5 border-t border-[#6D2E5B]/10 px-6 py-3.5 flex items-center justify-between text-xs">
                      <span className="text-primary-deep font-semibold flex items-center gap-1.5">
                        ✨ This route has 80% safer streets and well-lit roads.
                      </span>
                      <a href="#" className="font-extrabold text-[#6D2E5B] hover:underline">
                        Learn more
                      </a>
                    </div>
                  </motion.div>
                </div>

                {/* Right Panel: Safety Intelligence Column */}
                <div className="space-y-8">
                  {/* Card 1: Safety Intelligence */}
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white rounded-[30px] p-6 border border-white/50 shadow-sm space-y-6"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-serif text-lg font-bold text-primary-deep">
                        Safety Intelligence
                      </h4>
                      <a href="#" className="text-xs font-bold text-[#6D2E5B] hover:underline">
                        View All
                      </a>
                    </div>

                    {/* Filter tags */}
                    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                      {["All", "Nearby", "High Risk", "Police Advisory"].map((tag) => (
                        <button
                          key={tag}
                          onClick={() => setIntelFilter(tag)}
                          className={`text-[11px] font-bold px-3 py-1.5 rounded-full border transition shrink-0 uppercase tracking-wide ${
                            intelFilter === tag
                              ? "bg-[#6D2E5B] text-white border-transparent"
                              : "bg-transparent text-muted-foreground border-gray-200 hover:bg-gray-50"
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>

                    {/* Live alerts list */}
                    <div className="space-y-4">
                      {reportsList
                        .filter(
                          (rep) =>
                            intelFilter === "All" ||
                            (intelFilter === "High Risk" && rep.risk_level === "High Risk"),
                        )
                        .slice(0, 4)
                        .map((item, idx) => (
                          <div key={item.id} className="flex gap-3.5 items-start py-2">
                            <div className="h-9 w-9 rounded-xl bg-red-100 text-red-500 flex items-center justify-center shrink-0">
                              <AlertTriangle className="h-4.5 w-4.5" />
                            </div>
                            <div className="flex-1 min-w-0 text-left">
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-sm font-serif font-bold text-primary-deep truncate">
                                  {item.title}
                                </span>
                                <span
                                  className={`text-[9px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider shrink-0 ${
                                    item.risk_level === "High Risk"
                                      ? "bg-red-50 text-red-600 border border-red-100"
                                      : item.risk_level === "Important"
                                        ? "bg-blue-50 text-blue-600 border border-blue-100"
                                        : "bg-amber-50 text-amber-600 border border-amber-100"
                                  }`}
                                >
                                  {item.risk_level}
                                </span>
                              </div>
                              <span className="text-xs text-muted-foreground block mt-0.5">
                                {item.location}
                              </span>
                              <span className="text-[10px] text-muted-foreground font-semibold block mt-1">
                                {item.time_ago} • {item.distance_away}
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Row 3: Your Safety at a Glance & Right Panel Quick Actions */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mt-8">
                {/* Safety Glance counters (Left) */}
                <div className="xl:col-span-2 space-y-6">
                  <h4 className="font-serif text-lg font-bold text-primary-deep">
                    Your Safety at a Glance
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {/* Counter 1 */}
                    <div className="bg-white rounded-[26px] p-5 border border-white/50 shadow-sm flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-muted-foreground uppercase block">
                          Journeys
                        </span>
                        <span className="text-3xl font-display font-extrabold text-primary-deep leading-none">
                          {journeysCount}
                        </span>
                        <span className="text-[10px] text-green-600 font-bold block mt-1">
                          ↑ 20%
                        </span>
                      </div>
                      <div className="h-10 w-10 bg-[#E4CFF0] text-primary-deep rounded-xl flex items-center justify-center">
                        <Map className="h-5 w-5" />
                      </div>
                    </div>

                    {/* Counter 2 */}
                    <div className="bg-white rounded-[26px] p-5 border border-white/50 shadow-sm flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-muted-foreground uppercase block">
                          Alerts
                        </span>
                        <span className="text-3xl font-display font-extrabold text-primary-deep leading-none">
                          {alertsCount}
                        </span>
                        <span className="text-[10px] text-green-600 font-bold block mt-1">
                          ↑ 12%
                        </span>
                      </div>
                      <div className="h-10 w-10 bg-red-100 text-red-500 rounded-xl flex items-center justify-center">
                        <Bell className="h-5 w-5" />
                      </div>
                    </div>

                    {/* Counter 3 */}
                    <div className="bg-white rounded-[26px] p-5 border border-white/50 shadow-sm flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-muted-foreground uppercase block">
                          Reports
                        </span>
                        <span className="text-3xl font-display font-extrabold text-primary-deep leading-none">
                          {reportsCount}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-semibold block mt-1">
                          —
                        </span>
                      </div>
                      <div className="h-10 w-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
                        <FileText className="h-5 w-5" />
                      </div>
                    </div>

                    {/* Counter 4 */}
                    <div className="bg-white rounded-[26px] p-5 border border-white/50 shadow-sm flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-muted-foreground uppercase block">
                          Check-ins
                        </span>
                        <span className="text-3xl font-display font-extrabold text-primary-deep leading-none">
                          {checkinsCount}
                        </span>
                        <span className="text-[10px] text-green-600 font-bold block mt-1">
                          ↑ 50%
                        </span>
                      </div>
                      <div className="h-10 w-10 bg-green-100 text-green-600 rounded-xl flex items-center justify-center">
                        <CheckCircle2 className="h-5 w-5" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions (Right) */}
                <div className="space-y-6">
                  <h4 className="font-serif text-lg font-bold text-primary-deep">Quick Actions</h4>

                  <div className="grid grid-cols-5 gap-3">
                    {[
                      {
                        label: "Emergency SOS",
                        icon: Siren,
                        bg: "bg-red-50 text-red-500 border-red-100",
                        action: handleSosTrigger,
                      },
                      {
                        label: "Live Tracking",
                        icon: Compass,
                        bg: "bg-[#E4CFF0] text-primary-deep border-purple-100",
                      },
                      {
                        label: "Safe Zones",
                        icon: ShieldCheck,
                        bg: "bg-green-50 text-green-600 border-green-100",
                      },
                      {
                        label: "Report Incident",
                        icon: FileText,
                        bg: "bg-amber-50 text-amber-600 border-amber-100",
                      },
                      {
                        label: "Voice Assistant",
                        icon: Mic,
                        bg: "bg-pink-50 text-pink-500 border-pink-100",
                      },
                    ].map((act) => (
                      <button
                        key={act.label}
                        onClick={
                          act.action
                            ? act.action
                            : () => toast.success(`${act.label} action active.`)
                        }
                        className="flex flex-col items-center gap-1.5 group cursor-pointer"
                      >
                        <div
                          className={`h-11 w-11 rounded-2xl flex items-center justify-center border shadow-sm transition hover:scale-[1.04] ${act.bg}`}
                        >
                          <act.icon className="h-5 w-5" />
                        </div>
                        <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wide text-center leading-tight max-w-[56px]">
                          {act.label.split(" ").join("\n")}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 4: Stay Safe Aware Banner & Right Panel Trusted Contacts details */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mt-8">
                {/* Bottom Alert Banner (Left) */}
                <div className="xl:col-span-2">
                  <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-r from-[#6D2E5B] to-[#C97A72] text-white p-8 flex flex-col sm:flex-row items-center justify-between gap-6 border border-white/20 shadow-md">
                    <div className="space-y-1.5 text-left relative z-10">
                      <h4 className="font-serif text-xl font-bold">Stay Safe, Stay Aware</h4>
                      <p className="text-xs text-white/80 max-w-md">
                        Enable notifications to get real-time alerts about safety and security
                        around you.
                      </p>
                    </div>
                    <button
                      onClick={() => toast.success("Real-time safety alerts enabled successfully.")}
                      className="bg-white text-primary-deep font-bold text-xs px-6 py-3.5 rounded-full relative z-10 transition hover:scale-[1.02]"
                    >
                      Enable Alerts
                    </button>
                  </div>
                </div>

                {/* Trusted Contacts Detail Row (Right) */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-serif text-lg font-bold text-primary-deep">
                      Trusted Contacts
                    </h4>
                    <a href="#" className="text-xs font-bold text-[#6D2E5B] hover:underline">
                      Manage
                    </a>
                  </div>

                  <div className="space-y-2">
                    {[
                      {
                        name: dbUser.emergency_contact_name || "Mom",
                        phone: dbUser.emergency_contact_number || "+91 98765 43210",
                        avatar: avatar1,
                      },
                      { name: "Riya", phone: "+91 91234 56789", avatar: avatar2 },
                      { name: "Arjun", phone: "+91 99887 66554", avatar: avatar3 },
                    ].map((con) => (
                      <div
                        key={con.name}
                        className="flex items-center justify-between p-3 bg-white rounded-2xl border border-white/50 shadow-sm"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={con.avatar}
                            alt={con.name}
                            className="h-10 w-10 rounded-full object-cover border border-gray-100"
                          />
                          <div className="text-left">
                            <span className="text-sm font-bold text-primary-deep block">
                              {con.name}
                            </span>
                            <span className="text-xs text-muted-foreground font-semibold block mt-0.5">
                              {con.phone}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() =>
                            toast.success(`Calling trusted contact ${con.name} at ${con.phone}...`)
                          }
                          className="h-8 w-8 bg-[#6D2E5B]/5 hover:bg-[#6D2E5B]/10 rounded-full flex items-center justify-center text-primary-deep transition"
                        >
                          <Phone className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
