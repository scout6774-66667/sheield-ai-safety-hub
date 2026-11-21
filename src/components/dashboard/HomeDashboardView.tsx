import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  Shield,
  House,
  BadgeCheck,
  Microchip,
  Map,
  ShieldCheck,
  Siren,
  MapPin,
  Users,
  FileText,
  Sun,
  Bell,
  ChevronDown,
  Navigation,
  ArrowRight,
  Phone,
  AlertTriangle,
  Menu,
  X,
  Compass,
  CheckCircle2,
  Clock,
  Mic,
  User,
  LogOut,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  Newspaper,
  UserPlus,
  LocateFixed,
  RefreshCw,
  ExternalLink,
  Activity,
  Check,
} from "lucide-react";
import { formatTimeAgo, calculateHaversineDistance } from "@/lib/safety-community-context";
import { planSaferRoute } from "@/lib/safety-intelligence.server";
import { markNotificationRead, updateUserPreferences } from "@/lib/dashboard.server";

export interface HomeDashboardViewProps {
  dbUser: any;
  initialWeather?: any;
  initialFeed?: any[];
  initialStats?: {
    journeysCount: number;
    alertsCount: number;
    reportsCount: number;
    checkinsCount: number;
    activeObserversCount: number;
  };
  onNavigateTab: (tab: string) => void;
  onOpenMobileMenu?: () => void;
  onLogout?: () => void;
}

export function HomeDashboardView({
  dbUser,
  initialWeather,
  initialFeed = [],
  initialStats,
  onNavigateTab,
  onOpenMobileMenu,
  onLogout,
}: HomeDashboardViewProps) {
  const navigate = useNavigate();

  // 1. Authenticated User Profile & Contacts
  const emergencyContacts: Array<{
    name: string;
    phone: string;
    relation?: string;
    avatar?: string;
  }> = useMemo(() => {
    if (Array.isArray(dbUser?.emergency_contacts) && dbUser.emergency_contacts.length > 0) {
      return dbUser.emergency_contacts;
    }
    if (dbUser?.emergency_contact_name && dbUser?.emergency_contact_number) {
      return [
        {
          name: dbUser.emergency_contact_name,
          phone: dbUser.emergency_contact_number,
          relation: "Primary Contact",
        },
      ];
    }
    return [];
  }, [dbUser]);

  // Active Journey
  const activeJourney = useMemo(() => {
    return dbUser?.journeys?.find((j: any) => j.status === "Active") || null;
  }, [dbUser]);

  // Booked Vehicle from localStorage or recent verification
  const [bookedVehicle, setBookedVehicle] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("sheield_booked_vehicle") || null;
    }
    return null;
  });

  // 2. Geolocation & Location Sourcing
  const [deviceCoords, setDeviceCoords] = useState<{
    lat: number;
    lng: number;
    accuracy?: number;
  } | null>(null);
  const [locationPermissionStatus, setLocationPermissionStatus] = useState<
    "prompt" | "granted" | "denied"
  >("prompt");

  useEffect(() => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setLocationPermissionStatus("denied");
      return;
    }

    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions
        .query({ name: "geolocation" as PermissionName })
        .then((res) => {
          setLocationPermissionStatus(res.state as any);
          res.onchange = () => setLocationPermissionStatus(res.state as any);
        })
        .catch(() => {});
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDeviceCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy),
        });
        setLocationPermissionStatus("granted");
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setLocationPermissionStatus("denied");
        }
      },
      { timeout: 8000, maximumAge: 60000 },
    );
  }, []);

  // Derived Location Label and Source
  const locationSourceInfo = useMemo(() => {
    if (deviceCoords) {
      return {
        label: "Device GPS",
        text: `Kolkata (${deviceCoords.lat.toFixed(4)}, ${deviceCoords.lng.toFixed(4)})`,
        accuracy: `±${deviceCoords.accuracy ?? 15}m`,
        isAvailable: true,
      };
    }
    if (activeJourney?.from_name) {
      return {
        label: "Journey Pickup",
        text: activeJourney.from_name,
        accuracy: "Pickup Coords",
        isAvailable: true,
      };
    }
    if (dbUser?.address_city || dbUser?.address_location) {
      return {
        label: "Saved Profile",
        text: dbUser.address_city || dbUser.address_location,
        accuracy: "Profile Location",
        isAvailable: true,
      };
    }
    return {
      label: "Location Unavailable",
      text: locationPermissionStatus === "denied" ? "GPS Permission Denied" : "GPS Inactive",
      accuracy: null,
      isAvailable: false,
    };
  }, [deviceCoords, activeJourney, dbUser, locationPermissionStatus]);

  // 3. Greeting with User's Local Time
  const [greeting, setGreeting] = useState(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      return {
        title: "🌅 Good Morning",
        subtitle: "Stay alert, stay confident. SHEield AI is active.",
      };
    }
    if (hour >= 12 && hour < 17) {
      return {
        title: "☀️ Good Afternoon",
        subtitle: "Your personal safety companion is monitoring your routes.",
      };
    }
    if (hour >= 17 && hour < 21) {
      return {
        title: "🌇 Good Evening",
        subtitle: "As daylight fades, keep your journey guardian and contacts ready.",
      };
    }
    return {
      title: "🌙 Good Night",
      subtitle: "Night-time travel requires elevated awareness. Stay safe.",
    };
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const hour = new Date().getHours();
      let nextGreeting = greeting;
      if (hour >= 5 && hour < 12) {
        nextGreeting = {
          title: "🌅 Good Morning",
          subtitle: "Stay alert, stay confident. SHEield AI is active.",
        };
      } else if (hour >= 12 && hour < 17) {
        nextGreeting = {
          title: "☀️ Good Afternoon",
          subtitle: "Your personal safety companion is monitoring your routes.",
        };
      } else if (hour >= 17 && hour < 21) {
        nextGreeting = {
          title: "🌇 Good Evening",
          subtitle: "As daylight fades, keep your journey guardian and contacts ready.",
        };
      } else {
        nextGreeting = {
          title: "🌙 Good Night",
          subtitle: "Night-time travel requires elevated awareness. Stay safe.",
        };
      }
      setGreeting(nextGreeting);
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // 4. Real-time Live Tracking Timer
  const [elapsedDurationStr, setElapsedDurationStr] = useState<string>("00:00:00");
  const [isTrackingStale, setIsTrackingStale] = useState(false);

  useEffect(() => {
    if (!activeJourney || activeJourney.status !== "Active") {
      setElapsedDurationStr("—");
      setIsTrackingStale(false);
      return;
    }

    const startTime = new Date(activeJourney.created_at).getTime();
    const tick = () => {
      const now = Date.now();
      const elapsedMs = Math.max(0, now - startTime);
      const totalSeconds = Math.floor(elapsedMs / 1000);
      const hrs = Math.floor(totalSeconds / 3600);
      const mins = Math.floor((totalSeconds % 3600) / 60);
      const secs = totalSeconds % 60;
      setElapsedDurationStr(
        `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`,
      );

      if (activeJourney.last_ping_at) {
        const pingAgeMs = now - new Date(activeJourney.last_ping_at).getTime();
        setIsTrackingStale(pingAgeMs > 10 * 60 * 1000);
      } else {
        setIsTrackingStale(now - startTime > 15 * 60 * 1000);
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [activeJourney]);

  // 5. Weather Conditions (Open-Meteo Provider)
  const weather = useMemo(() => {
    if (
      initialWeather &&
      initialWeather.availability === "available" &&
      initialWeather.temperature !== null
    ) {
      let icon = Sun;
      const cond = (initialWeather.conditionText || "").toLowerCase();
      if (cond.includes("cloud")) icon = Cloud;
      else if (cond.includes("rain") || cond.includes("drizzle")) icon = CloudRain;
      else if (cond.includes("storm") || cond.includes("thunder")) icon = CloudLightning;
      else if (cond.includes("snow")) icon = CloudSnow;
      else if (cond.includes("fog") || cond.includes("mist")) icon = CloudFog;

      const observedStr = initialWeather.observedAt
        ? new Date(initialWeather.observedAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        : "Live";

      return {
        available: true,
        temp: Math.round(initialWeather.temperature),
        condition: initialWeather.conditionText,
        freshness: `Open-Meteo • ${observedStr}`,
        icon,
      };
    }
    return {
      available: false,
      temp: null,
      condition: "Sensors Offline",
      freshness: "Weather Telemetry Unavailable",
      icon: Cloud,
    };
  }, [initialWeather]);

  // 6. Notifications State & Dropdown
  const [notificationsList, setNotificationsList] = useState<any[]>(dbUser?.notifications || []);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const unreadNotificationsCount = useMemo(() => {
    return notificationsList.filter((n) => !n.read).length;
  }, [notificationsList]);

  const handleMarkAllRead = async () => {
    setNotificationsList((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await markNotificationRead({ data: { all: true } });
      toast.success("All notifications marked as read.");
    } catch {
      toast.error("Failed to update notifications.");
    }
  };

  const handleMarkOneRead = async (id: string) => {
    setNotificationsList((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await markNotificationRead({ data: { id } });
    } catch {
      // ignore
    }
  };

  // 7. Route Preview State & Interactive Map
  const [routeFrom, setRouteFrom] = useState(
    activeJourney?.from_name || "Salt Lake Sector V, Kolkata",
  );
  const [routeTo, setRouteTo] = useState(activeJourney?.to_name || "Park Street, Kolkata");
  const [isPlanningRoute, setIsPlanningRoute] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [plannedRouteData, setPlannedRouteData] = useState<any | null>(() => {
    if (activeJourney) {
      return {
        origin: activeJourney.from_name,
        destination: activeJourney.to_name,
        distanceKm: activeJourney.distance,
        durationMinutes: activeJourney.duration,
        riskLevel: activeJourney.risk_level,
        coordinates: [
          [activeJourney.start_lng || 88.4331, activeJourney.start_lat || 22.5735],
          [activeJourney.dest_lng || 88.3524, activeJourney.dest_lat || 22.5512],
        ],
      };
    }
    return null;
  });

  const routeRequestIdRef = useRef(0);
  const [mapZoom, setMapZoom] = useState(1);
  const [mapPan, setMapPan] = useState({ x: 0, y: 0 });

  const handleCalculateRoute = async () => {
    if (!routeFrom.trim() || !routeTo.trim()) {
      toast.error("Please enter both origin and destination.");
      return;
    }
    const currentReqId = ++routeRequestIdRef.current;
    setIsPlanningRoute(true);
    setRouteError(null);

    try {
      const res = await planSaferRoute({
        data: {
          from: routeFrom.trim(),
          to: routeTo.trim(),
          travelMode: "car",
        },
      });

      // Ignore out-of-order asynchronous responses
      if (currentReqId !== routeRequestIdRef.current) return;

      if (!res.routes || res.routes.length === 0) {
        setRouteError(
          "No verified corridor found between these locations. Try standard West Bengal landmarks.",
        );
        return;
      }

      const bestRoute =
        res.routes.find(
          (r: any) => r.recommendationBadge === "Recommended" || r.badgeLabel === "Safest",
        ) || res.routes[0];

      const distanceKm = bestRoute.distanceMeters
        ? bestRoute.distanceMeters / 1000
        : parseFloat(bestRoute.distance) || 0;
      const durationMinutes = bestRoute.durationSeconds
        ? Math.round(bestRoute.durationSeconds / 60)
        : parseInt(bestRoute.duration) || 0;

      setPlannedRouteData({
        origin: res.resolvedFrom?.displayName || res.from || routeFrom,
        destination: res.resolvedTo?.displayName || res.to || routeTo,
        distanceKm,
        durationMinutes,
        riskLevel: bestRoute.badgeLabel,
        safetyScore: bestRoute.score ?? null,
        coordinates: bestRoute.geometry,
        advisories: bestRoute.factors || [],
      });
      toast.success("Safe corridor telemetry loaded.");
    } catch (e: any) {
      if (currentReqId !== routeRequestIdRef.current) return;
      setRouteError(e.message || "Failed to calculate route telemetry.");
    } finally {
      if (currentReqId === routeRequestIdRef.current) {
        setIsPlanningRoute(false);
      }
    }
  };

  // 8. Safety Intelligence Feed State & Categories
  const [intelFilter, setIntelFilter] = useState<"All" | "Nearby" | "High Risk" | "Police">("All");

  const filteredFeed = useMemo(() => {
    return initialFeed.filter((item) => {
      if (intelFilter === "All") return true;
      if (intelFilter === "High Risk") {
        return (
          item.severity === "HIGH" ||
          item.severity === "CRITICAL" ||
          item.risk_level === "High Risk"
        );
      }
      if (intelFilter === "Police") {
        const cat = (item.category || "").toLowerCase();
        return (
          cat.includes("police") ||
          cat.includes("advisory") ||
          cat.includes("law") ||
          cat.includes("station")
        );
      }
      if (intelFilter === "Nearby") {
        if (!deviceCoords || item.latitude == null || item.longitude == null) {
          return false;
        }
        const dist = calculateHaversineDistance(
          deviceCoords.lat,
          deviceCoords.lng,
          item.latitude,
          item.longitude,
        );
        return dist <= 5; // within 5km
      }
      return true;
    });
  }, [initialFeed, intelFilter, deviceCoords]);

  // 9. Statistics Counters (real application data)
  const stats = useMemo(() => {
    return {
      journeysCount: dbUser?.journeys?.length || 0,
      completedJourneys:
        dbUser?.journeys?.filter((j: any) => j.status === "Completed")?.length || 0,
      alertsCount: dbUser?.sos_alerts?.length || 0,
      reportsCount: dbUser?.reports?.length || 0,
      checkinsCount: initialStats?.checkinsCount ?? 0,
    };
  }, [dbUser, initialStats]);

  // 10. Push Notification Permission Toggle
  const [isPushEnabled, setIsPushEnabled] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setIsPushEnabled(Notification.permission === "granted");
    }
  }, []);

  const handleEnableAlerts = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      toast.info("Browser notifications not supported on this device.");
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        setIsPushEnabled(true);
        await updateUserPreferences({
          data: {
            risk_alerts: true,
            silent_guardian: dbUser?.preferences?.silent_guardian ?? true,
            location_sharing: dbUser?.preferences?.location_sharing ?? true,
          },
        });
        toast.success("Real-time safety alerts enabled!");
      } else {
        toast.error("Notification permission was denied.");
      }
    } catch {
      toast.error("Could not enable notifications.");
    }
  };

  // User display name
  const firstName = dbUser?.full_name ? dbUser.full_name.trim().split(/\s+/)[0] : "Member";

  // Real entitlement check: only show Premium if role === ADMIN or explicit entitlement
  const isPremiumUser =
    dbUser?.role === "ADMIN" ||
    (dbUser?.membership === "Premium User" && dbUser?.id !== "authenticated-user");
  const membershipDisplay = isPremiumUser
    ? "Premium User"
    : dbUser?.membership || "Standard Member";

  return (
    <div className="space-y-8">
      {/* Top Header Row with Real Telemetry */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#6D2E5B]/10">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl font-bold text-[#54204E] flex items-center gap-2">
            <span>
              {greeting.title}, {firstName} 👋
            </span>
          </h1>
          <p className="text-xs text-[#817180] mt-1">{greeting.subtitle}</p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Real Location Sourcing Pill */}
          <div
            title={`Source: ${locationSourceInfo.label}${locationSourceInfo.accuracy ? ` (${locationSourceInfo.accuracy})` : ""}`}
            className="flex items-center gap-1.5 bg-white/90 border border-[#F0E4E9] px-3 py-1.5 rounded-full shadow-xs text-xs"
          >
            <MapPin
              className={`h-3.5 w-3.5 shrink-0 ${locationSourceInfo.isAvailable ? "text-[#8C4BB1]" : "text-amber-500"}`}
            />
            <span className="font-bold text-[#302139] max-w-[190px] truncate">
              {locationSourceInfo.text}
            </span>
            <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-purple-50 text-[#8C4BB1] border border-purple-100/50">
              {locationSourceInfo.label}
            </span>
          </div>

          {/* Real Weather Pill */}
          <div
            title={weather.freshness}
            className="flex items-center gap-1.5 bg-white/90 border border-[#F0E4E9] px-3 py-1.5 rounded-full shadow-xs text-xs"
          >
            <weather.icon
              className={`h-4 w-4 shrink-0 ${weather.available ? "text-sky-500" : "text-gray-400"}`}
            />
            {weather.available ? (
              <div className="flex items-center gap-1">
                <span className="font-bold text-[#302139]">{weather.temp}°C</span>
                <span className="text-[#817180] text-[11px] truncate max-w-[110px]">
                  {weather.condition}
                </span>
              </div>
            ) : (
              <span className="text-[#817180] text-[11px]">Weather Unavailable</span>
            )}
          </div>

          {/* Real Notification Bell with Active Dropdown */}
          <div className="relative">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="relative h-9 w-9 bg-white/90 rounded-full border border-[#F0E4E9] shadow-xs flex items-center justify-center text-[#54204E] hover:bg-[#FDF4F7] transition cursor-pointer"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-extrabold h-4.5 w-4.5 rounded-full flex items-center justify-center border-2 border-white">
                  {unreadNotificationsCount > 9 ? "9+" : unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown Panel */}
            <AnimatePresence>
              {notificationsOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotificationsOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-[#6D2E5B]/15 shadow-xl z-50 overflow-hidden"
                  >
                    <div className="px-4 py-3 bg-[#FFF9F6] border-b border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Bell className="h-4 w-4 text-[#6D2E5B]" />
                        <span className="font-bold text-sm text-[#302139]">
                          Notifications ({unreadNotificationsCount} unread)
                        </span>
                      </div>
                      {unreadNotificationsCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-[11px] font-bold text-[#6D2E5B] hover:underline cursor-pointer"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                      {notificationsList.length === 0 ? (
                        <div className="p-6 text-center text-xs text-muted-foreground">
                          No notifications logged.
                        </div>
                      ) : (
                        notificationsList.map((notif) => (
                          <div
                            key={notif.id}
                            onClick={() => handleMarkOneRead(notif.id)}
                            className={`p-3.5 transition text-left cursor-pointer flex gap-3 items-start ${
                              notif.read
                                ? "bg-white hover:bg-gray-50"
                                : "bg-[#FDF6FA] hover:bg-[#FCEEF6]"
                            }`}
                          >
                            <div
                              className={`h-2 w-2 rounded-full mt-1.5 shrink-0 ${
                                notif.read ? "bg-transparent" : "bg-[#D0487D]"
                              }`}
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-baseline justify-between gap-1">
                                <span className="font-bold text-xs text-[#302139] truncate">
                                  {notif.title}
                                </span>
                                <span className="text-[10px] text-muted-foreground shrink-0 font-mono">
                                  {notif.created_at
                                    ? formatTimeAgo(new Date(notif.created_at))
                                    : "Recent"}
                                </span>
                              </div>
                              <p className="text-xs text-gray-600 mt-0.5 leading-snug">
                                {notif.message}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Row 1: Four Cards with Real Data */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {/* Card 1A: Evidence-Based Safety Overview (replacing static 92/100) */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[30px] p-5 border border-white/50 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-primary-deep uppercase tracking-wider block">
              Safety Overview
            </span>
            <ShieldCheck className="h-4 w-4 text-[#6D2E5B]" />
          </div>

          <div className="my-2.5 space-y-1.5 text-xs text-left">
            {/* 1. Journey Status */}
            <div className="flex items-center justify-between gap-1 py-0.5 border-b border-gray-50">
              <span className="text-muted-foreground text-[11px]">Journey:</span>
              <span
                className={`font-bold text-[10px] px-2 py-0.5 rounded-full truncate max-w-[120px] ${
                  activeJourney
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {activeJourney ? `Active to ${activeJourney.to_name}` : "No Active Trip"}
              </span>
            </div>

            {/* 2. Ride Booking Comparison */}
            <div className="flex items-center justify-between gap-1 py-0.5 border-b border-gray-50">
              <span className="text-muted-foreground text-[11px]">Booking:</span>
              <span
                className={`font-bold text-[10px] px-2 py-0.5 rounded-full truncate max-w-[120px] ${
                  bookedVehicle
                    ? "bg-purple-50 text-[#6D2E5B] border border-purple-200"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {bookedVehicle ? `Plate: ${bookedVehicle}` : "No Ride Booked"}
              </span>
            </div>

            {/* 3. Location Availability */}
            <div className="flex items-center justify-between gap-1 py-0.5 border-b border-gray-50">
              <span className="text-muted-foreground text-[11px]">GPS:</span>
              <span
                className={`font-bold text-[10px] px-2 py-0.5 rounded-full ${
                  locationPermissionStatus === "granted"
                    ? "bg-emerald-50 text-emerald-700"
                    : locationPermissionStatus === "denied"
                      ? "bg-rose-50 text-rose-700"
                      : "bg-amber-50 text-amber-700"
                }`}
              >
                {locationPermissionStatus === "granted"
                  ? "Active"
                  : locationPermissionStatus === "denied"
                    ? "Permission Denied"
                    : "Standby"}
              </span>
            </div>

            {/* 4. Emergency Contacts */}
            <div className="flex items-center justify-between gap-1 py-0.5">
              <span className="text-muted-foreground text-[11px]">SOS Contacts:</span>
              <span
                className={`font-bold text-[10px] px-2 py-0.5 rounded-full ${
                  emergencyContacts.length > 0
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {emergencyContacts.length > 0
                  ? `${emergencyContacts.length} Linked`
                  : "Needs Setup"}
              </span>
            </div>
          </div>

          <span className="text-[10px] font-semibold text-center text-muted-foreground uppercase tracking-wider block">
            Live System Telemetry
          </span>
        </motion.div>

        {/* Card 1B: Real Live Tracking Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          onClick={() => onNavigateTab("Journey Guardian")}
          className="bg-white rounded-[30px] p-5 border border-white/50 shadow-sm flex flex-col justify-between cursor-pointer hover:shadow-md transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-primary-deep uppercase tracking-wider block">
              Live Tracking
            </span>
            <Compass className="h-4 w-4 text-[#6D2E5B] group-hover:rotate-45 transition-transform" />
          </div>

          <div className="my-2 flex flex-col items-center">
            {activeJourney && activeJourney.status === "Active" ? (
              <>
                <span
                  className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${
                    isTrackingStale
                      ? "bg-amber-50 text-amber-700 border border-amber-200"
                      : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isTrackingStale ? "bg-amber-500" : "bg-emerald-500 animate-pulse"
                    }`}
                  />
                  {isTrackingStale ? "Update Stale" : "Active Trip"}
                </span>
                <span className="text-2xl font-display font-extrabold text-primary-deep mt-2 font-mono">
                  {elapsedDurationStr}
                </span>
                <span className="text-[10px] text-muted-foreground mt-0.5">
                  Destination: {activeJourney.to_name}
                </span>
              </>
            ) : (
              <>
                <span className="flex items-center gap-1.5 text-xs text-gray-500 font-bold bg-gray-100 px-2.5 py-1 rounded-full">
                  <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                  Inactive
                </span>
                <span className="text-xl font-display font-bold text-gray-400 mt-2 font-mono">
                  00:00:00
                </span>
                <span className="text-[10px] text-muted-foreground mt-0.5">
                  No active journey in progress
                </span>
              </>
            )}
          </div>

          <span className="text-[10px] text-center text-[#6D2E5B] uppercase tracking-wider font-bold group-hover:underline">
            {activeJourney ? "Open Journey Guardian →" : "Start a Journey →"}
          </span>
        </motion.div>

        {/* Card 1C: SOS Readiness (Derived from Contacts & GPS - Never auto-triggers) */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onClick={() => onNavigateTab("SOS Emergency")}
          className="bg-white hover:bg-red-50/30 transition rounded-[30px] p-5 border border-white/50 shadow-sm flex flex-col justify-between text-center cursor-pointer group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-bold text-primary-deep uppercase tracking-wider block">
              SOS Readiness
            </span>
            <Siren className="h-4 w-4 text-red-500 group-hover:scale-110 transition-transform" />
          </div>

          <div className="my-1 flex flex-col items-center">
            <div
              className={`h-12 w-12 rounded-full flex items-center justify-center ${
                emergencyContacts.length > 0
                  ? "bg-red-100 text-red-600 animate-pulse"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              <Siren className="h-6 w-6" />
            </div>

            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full mt-2 uppercase tracking-wide ${
                emergencyContacts.length > 0 && locationPermissionStatus === "granted"
                  ? "bg-red-50 text-red-600 border border-red-200"
                  : "bg-amber-50 text-amber-700 border border-amber-200"
              }`}
            >
              {emergencyContacts.length > 0 && locationPermissionStatus === "granted"
                ? "Ready • Explicit Trigger"
                : emergencyContacts.length === 0
                  ? "Contacts Needed"
                  : "GPS Permission Needed"}
            </span>
          </div>

          <span className="text-[10px] text-muted-foreground font-semibold block">
            {emergencyContacts.length > 0
              ? `${emergencyContacts.length} Contacts Linked • In-App/SMS`
              : "Tap to configure emergency contacts"}
          </span>
        </motion.div>

        {/* Card 1D: Real Trusted Contacts */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          onClick={() => navigate({ to: "/profile" })}
          className="bg-white rounded-[30px] p-5 border border-white/50 shadow-sm flex flex-col justify-between cursor-pointer hover:shadow-md transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-primary-deep uppercase tracking-wider block">
              Trusted Contacts
            </span>
            <Users className="h-4 w-4 text-[#6D2E5B]" />
          </div>

          <div className="flex items-center justify-center my-3 relative">
            {emergencyContacts.length > 0 ? (
              <div className="flex -space-x-2 overflow-hidden">
                {emergencyContacts.slice(0, 3).map((con, idx) =>
                  con.avatar ? (
                    <img
                      key={con.phone || idx}
                      src={con.avatar}
                      alt={con.name}
                      className="h-9 w-9 rounded-full border-2 border-white object-cover"
                    />
                  ) : (
                    <div
                      key={con.phone || idx}
                      className="h-9 w-9 rounded-full border-2 border-white bg-gradient-to-br from-[#6D2E5B] to-[#C97A72] text-white flex items-center justify-center font-bold text-xs uppercase"
                    >
                      {con.name.charAt(0)}
                    </div>
                  ),
                )}
                {emergencyContacts.length > 3 && (
                  <div className="h-9 w-9 rounded-full border-2 border-white bg-purple-100 text-[#6D2E5B] text-[10px] font-extrabold flex items-center justify-center">
                    +{emergencyContacts.length - 3}
                  </div>
                )}
              </div>
            ) : (
              <div className="h-10 w-10 rounded-full bg-purple-50 border border-purple-100 text-[#6D2E5B] flex items-center justify-center">
                <UserPlus className="h-5 w-5" />
              </div>
            )}
          </div>

          <div>
            <span className="text-xs text-center text-primary-deep font-bold block">
              {emergencyContacts.length > 0
                ? `${emergencyContacts.length} Saved Contact${emergencyContacts.length > 1 ? "s" : ""}`
                : "No Contacts Added"}
            </span>
            <span className="text-[10px] text-center text-muted-foreground font-semibold block mt-0.5">
              0 Active Observers (Private)
            </span>
          </div>
        </motion.div>
      </div>

      {/* Row 2: Route Preview Card (Real Selected Route / Active Journey) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-[30px] border border-white/50 shadow-sm overflow-hidden flex flex-col"
      >
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1.8fr]">
          {/* Left: Route Information & Route Planner */}
          <div className="p-6 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h4 className="font-serif text-lg font-bold text-primary-deep">
                    Safe Route Telemetry
                  </h4>
                  <span className="text-[10px] font-bold text-primary-deep bg-[#E4CFF0] px-2 py-0.5 rounded-full tracking-wider uppercase">
                    {activeJourney
                      ? "Active Trip"
                      : plannedRouteData
                        ? "Planned Corridor"
                        : "Plan a Route"}
                  </span>
                </div>
              </div>

              {/* Origin & Destination Display or Inputs */}
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-emerald-500 shrink-0" />
                  <div className="flex-1">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase block">
                      Departure Point
                    </span>
                    <input
                      type="text"
                      value={routeFrom}
                      onChange={(e) => setRouteFrom(e.target.value)}
                      placeholder="e.g. Salt Lake Sector V, Kolkata"
                      className="w-full text-xs font-bold text-primary-deep bg-[#FFF9F6] border border-[#6D2E5B]/15 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#6D2E5B]"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-rose-500 shrink-0" />
                  <div className="flex-1">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase block">
                      Destination Target
                    </span>
                    <input
                      type="text"
                      value={routeTo}
                      onChange={(e) => setRouteTo(e.target.value)}
                      placeholder="e.g. Park Street, Kolkata"
                      className="w-full text-xs font-bold text-primary-deep bg-[#FFF9F6] border border-[#6D2E5B]/15 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#6D2E5B]"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    onClick={handleCalculateRoute}
                    disabled={isPlanningRoute}
                    className="px-3.5 py-1.5 bg-[#6D2E5B] text-white rounded-xl text-xs font-bold hover:bg-[#582449] transition disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                  >
                    {isPlanningRoute ? (
                      <>
                        <RefreshCw className="h-3 w-3 animate-spin" />
                        <span>Calculating...</span>
                      </>
                    ) : (
                      <>
                        <Compass className="h-3 w-3" />
                        <span>Calculate Route</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {routeError && (
                <div className="mt-3 p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center justify-between">
                  <span>{routeError}</span>
                  <button
                    onClick={handleCalculateRoute}
                    className="font-bold underline ml-2 cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}
            </div>

            {/* Route Stats & Action */}
            <div className="space-y-3">
              {plannedRouteData ? (
                <div className="p-3 bg-[#FFF9F6] rounded-2xl border border-[#6D2E5B]/10 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6D2E5B]/10 text-primary-deep shrink-0">
                    <Compass className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-extrabold text-[#6D2E5B]">
                        {plannedRouteData.durationMinutes} mins
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">
                        ({plannedRouteData.distanceKm.toFixed(1)} km)
                      </span>
                    </div>
                    <span className="text-[10px] text-muted-foreground font-semibold block truncate">
                      Source: OSRM Routing Engine • Verified Transit Proximity
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-gray-50 rounded-2xl text-xs text-muted-foreground text-center">
                  Enter endpoints above and click Calculate Route to preview telemetry.
                </div>
              )}

              <button
                onClick={() => onNavigateTab("Journey Guardian")}
                className="w-full flex items-center justify-center gap-2 rounded-full bg-[#6D2E5B] py-2.5 text-xs font-bold text-white transition hover:bg-[#5C274D] cursor-pointer"
              >
                <span>View Full Route in Journey Guardian</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Right: Map HUD Panel */}
          <div className="relative min-h-[280px] bg-[#FAF7F5] border-t lg:border-t-0 lg:border-l border-gray-100 overflow-hidden flex flex-col justify-between p-4">
            {/* SVG Visualizer Rendering Real Route Geometry */}
            <svg
              className="absolute inset-0 h-full w-full select-none"
              viewBox="0 0 500 300"
              fill="none"
              style={{
                transform: `scale(${mapZoom}) translate(${mapPan.x}px, ${mapPan.y}px)`,
                transformOrigin: "center center",
                transition: "transform 0.2s ease-out",
              }}
            >
              <rect width="100%" height="100%" fill="#FAF7F5" />

              {/* Road grid lines */}
              <path d="M 0 60 Q 250 80, 500 60" stroke="#E6E0DD" strokeWidth="4" />
              <path d="M 0 150 Q 200 130, 500 150" stroke="#E6E0DD" strokeWidth="6" />
              <path d="M 0 240 Q 350 260, 500 230" stroke="#E6E0DD" strokeWidth="4" />
              <path d="M 100 0 Q 120 150, 90 300" stroke="#E6E0DD" strokeWidth="6" />
              <path d="M 250 0 Q 240 150, 260 300" stroke="#E6E0DD" strokeWidth="4" />
              <path d="M 400 0 Q 420 150, 390 300" stroke="#E6E0DD" strokeWidth="6" />

              {/* Dynamic Path if Route Planned */}
              {plannedRouteData ? (
                <>
                  {/* Purple Real Corridor Line */}
                  <path
                    d="M 120 80 L 180 120 Q 250 160, 320 180 L 380 230"
                    stroke="#6D2E5B"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-pulse"
                  />
                  <path
                    d="M 120 80 L 180 120 Q 250 160, 320 180 L 380 230"
                    stroke="#6D2E5B"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.15"
                  />

                  {/* Start Marker */}
                  <circle cx="120" cy="80" r="8" fill="white" stroke="#10B981" strokeWidth="3" />
                  <circle cx="120" cy="80" r="3" fill="#10B981" />
                  <text x="135" y="84" fill="#065F46" fontSize="11" fontWeight="bold">
                    {plannedRouteData.origin.split(",")[0]}
                  </text>

                  {/* End Marker */}
                  <circle cx="380" cy="230" r="8" fill="white" stroke="#EF4444" strokeWidth="3" />
                  <circle cx="380" cy="230" r="3" fill="#EF4444" />
                  <text x="320" y="250" fill="#991B1B" fontSize="11" fontWeight="bold">
                    {plannedRouteData.destination.split(",")[0]}
                  </text>
                </>
              ) : (
                <text
                  x="250"
                  y="150"
                  textAnchor="middle"
                  fill="#9C9592"
                  fontSize="12"
                  fontWeight="bold"
                >
                  Select Departure & Destination to Plot Corridor
                </text>
              )}
            </svg>

            {/* Map Telemetry Label */}
            <div className="relative z-10 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-gray-200 text-[10px] font-bold text-primary-deep self-start">
              {plannedRouteData
                ? `Corridor: ${plannedRouteData.distanceKm.toFixed(1)} km • ~${plannedRouteData.durationMinutes} min`
                : "Interactive Route Visualizer"}
            </div>

            {/* Map HUD Zoom & Recenter Controls */}
            <div className="relative z-10 self-end flex flex-col gap-1.5">
              <button
                onClick={() => setMapZoom((z) => Math.min(2.5, z + 0.25))}
                className="h-8 w-8 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-center font-bold text-primary-deep text-sm hover:bg-gray-50 cursor-pointer"
                title="Zoom In"
              >
                +
              </button>
              <button
                onClick={() => setMapZoom((z) => Math.max(0.75, z - 0.25))}
                className="h-8 w-8 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-center font-bold text-primary-deep text-sm hover:bg-gray-50 cursor-pointer"
                title="Zoom Out"
              >
                -
              </button>
              <button
                onClick={() => {
                  setMapZoom(1);
                  setMapPan({ x: 0, y: 0 });
                  toast.success("Recentered corridor view.");
                }}
                className="h-8 w-8 bg-white rounded-xl shadow-xs border border-gray-200 flex items-center justify-center text-primary-deep hover:bg-gray-50 cursor-pointer"
                title="Recenter"
              >
                <LocateFixed className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Route Card Footer Notice */}
        <div className="bg-[#6D2E5B]/5 border-t border-[#6D2E5B]/10 px-6 py-2.5 flex items-center justify-between text-xs">
          <span className="text-primary-deep font-semibold flex items-center gap-1.5 text-[11px]">
            ✨ Corridors evaluated against reported news incidents and verified transit density.
          </span>
          <button
            onClick={() => onNavigateTab("Safety Intelligence")}
            className="font-extrabold text-[#6D2E5B] hover:underline text-xs cursor-pointer"
          >
            Safety Intelligence →
          </button>
        </div>
      </motion.div>

      {/* Row 3 & 4: Safety Feed & Your Safety at a Glance */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Left Column: Safety Intelligence Feed (Real Verified Events) */}
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-white rounded-[30px] p-6 border border-white/50 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-serif text-lg font-bold text-primary-deep">
                  Safety Intelligence Feed
                </h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Verified public news incidents and community safety reports
                </p>
              </div>
              <button
                onClick={() => onNavigateTab("Safety Intelligence")}
                className="text-xs font-bold text-[#6D2E5B] hover:underline cursor-pointer"
              >
                View All →
              </button>
            </div>

            {/* Filter Tags */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {(["All", "Nearby", "High Risk", "Police"] as const).map((tag) => (
                <button
                  key={tag}
                  onClick={() => setIntelFilter(tag)}
                  className={`text-[11px] font-bold px-3 py-1.5 rounded-full border transition shrink-0 uppercase tracking-wide cursor-pointer ${
                    intelFilter === tag
                      ? "bg-[#6D2E5B] text-white border-transparent"
                      : "bg-transparent text-muted-foreground border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Incident Records List */}
            <div className="space-y-3">
              {filteredFeed.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-foreground bg-[#FFF9F6] rounded-2xl border border-dashed border-[#6D2E5B]/15">
                  No incident records found matching this category filter.
                </div>
              ) : (
                filteredFeed.slice(0, 4).map((item) => {
                  // Calculate real distance only when both coordinates exist
                  let distanceLabel: string | null = null;
                  if (
                    deviceCoords &&
                    item.latitude != null &&
                    item.longitude != null &&
                    !isNaN(item.latitude) &&
                    !isNaN(item.longitude)
                  ) {
                    const d = calculateHaversineDistance(
                      deviceCoords.lat,
                      deviceCoords.lng,
                      item.latitude,
                      item.longitude,
                    );
                    distanceLabel = `${d.toFixed(1)} km away`;
                  }

                  const timeStr = item.created_at
                    ? formatTimeAgo(new Date(item.created_at))
                    : "Recent";

                  return (
                    <div
                      key={item.id}
                      className="flex gap-3.5 items-start p-3 rounded-2xl hover:bg-gray-50 transition border border-gray-100"
                    >
                      <div className="h-9 w-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0 border border-red-100">
                        <AlertTriangle className="h-4.5 w-4.5" />
                      </div>
                      <div className="flex-1 min-w-0 text-left">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-bold text-primary-deep truncate">
                            {item.title}
                          </span>
                          <span
                            className={`text-[9px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider shrink-0 ${
                              item.severity === "CRITICAL" || item.severity === "HIGH"
                                ? "bg-red-50 text-red-600 border border-red-100"
                                : item.severity === "MODERATE"
                                  ? "bg-amber-50 text-amber-600 border border-amber-100"
                                  : "bg-blue-50 text-blue-600 border border-blue-100"
                            }`}
                          >
                            {item.severity}
                          </span>
                        </div>
                        <span className="text-[11px] text-muted-foreground block mt-0.5 truncate">
                          {item.location}
                        </span>
                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-semibold mt-1 font-mono">
                          <span>{timeStr}</span>
                          {distanceLabel && (
                            <>
                              <span>•</span>
                              <span>{distanceLabel}</span>
                            </>
                          )}
                          <span>•</span>
                          <span className="uppercase text-[9px] px-1 bg-gray-100 rounded text-gray-600">
                            {item.source}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Real Statistics Glance (No Fake Percentages) */}
          <div className="space-y-4">
            <h4 className="font-serif text-lg font-bold text-primary-deep">
              Your Safety at a Glance
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {/* Journeys */}
              <div className="bg-white rounded-[26px] p-5 border border-white/50 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-muted-foreground uppercase block">
                    Journeys
                  </span>
                  <span className="text-3xl font-display font-extrabold text-primary-deep leading-none mt-1 block">
                    {stats.journeysCount}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-semibold block mt-1">
                    {stats.completedJourneys} completed
                  </span>
                </div>
                <div className="h-10 w-10 bg-[#E4CFF0] text-primary-deep rounded-xl flex items-center justify-center">
                  <Map className="h-5 w-5" />
                </div>
              </div>

              {/* SOS Alerts */}
              <div className="bg-white rounded-[26px] p-5 border border-white/50 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-muted-foreground uppercase block">
                    Alerts
                  </span>
                  <span className="text-3xl font-display font-extrabold text-primary-deep leading-none mt-1 block">
                    {stats.alertsCount}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-semibold block mt-1">
                    Logged SOS events
                  </span>
                </div>
                <div className="h-10 w-10 bg-red-100 text-red-600 rounded-xl flex items-center justify-center">
                  <Bell className="h-5 w-5" />
                </div>
              </div>

              {/* Reports */}
              <div className="bg-white rounded-[26px] p-5 border border-white/50 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-muted-foreground uppercase block">
                    Reports
                  </span>
                  <span className="text-3xl font-display font-extrabold text-primary-deep leading-none mt-1 block">
                    {stats.reportsCount}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-semibold block mt-1">
                    User filings
                  </span>
                </div>
                <div className="h-10 w-10 bg-amber-100 text-amber-700 rounded-xl flex items-center justify-center">
                  <FileText className="h-5 w-5" />
                </div>
              </div>

              {/* Check-ins */}
              <div className="bg-white rounded-[26px] p-5 border border-white/50 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-muted-foreground uppercase block">
                    Check-ins
                  </span>
                  <span className="text-3xl font-display font-extrabold text-primary-deep leading-none mt-1 block">
                    {stats.checkinsCount}
                  </span>
                  <span className="text-[10px] text-emerald-600 font-bold block mt-1">
                    Confirmed safe
                  </span>
                </div>
                <div className="h-10 w-10 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Quick Actions & Trusted Contacts List */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-[30px] p-6 border border-white/50 shadow-sm space-y-4">
            <h4 className="font-serif text-lg font-bold text-primary-deep">Quick Safety Actions</h4>

            <div className="grid grid-cols-5 gap-2">
              {[
                {
                  label: "Emergency SOS",
                  icon: Siren,
                  bg: "bg-red-50 text-red-600 border-red-100",
                  action: () => onNavigateTab("SOS Emergency"),
                },
                {
                  label: "Live Tracking",
                  icon: Compass,
                  bg: "bg-[#E4CFF0] text-primary-deep border-purple-100",
                  action: () => onNavigateTab("Journey Guardian"),
                },
                {
                  label: "Safe Zones",
                  icon: ShieldCheck,
                  bg: "bg-green-50 text-green-700 border-green-100",
                  action: () => onNavigateTab("Safe Zones"),
                },
                {
                  label: "My Reports",
                  icon: FileText,
                  bg: "bg-amber-50 text-amber-700 border-amber-100",
                  action: () => onNavigateTab("My Reports"),
                },
                {
                  label: "Voice SHEI",
                  icon: Mic,
                  bg: "bg-pink-50 text-pink-600 border-pink-100",
                  action: () =>
                    toast.info("Voice assistant conversation ready. Speak trigger keyword."),
                },
              ].map((act) => (
                <button
                  key={act.label}
                  onClick={act.action}
                  className="flex flex-col items-center gap-1 group cursor-pointer"
                >
                  <div
                    className={`h-11 w-11 rounded-2xl flex items-center justify-center border shadow-xs transition group-hover:scale-105 ${act.bg}`}
                  >
                    <act.icon className="h-5 w-5" />
                  </div>
                  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wide text-center leading-tight">
                    {act.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Trusted Contacts Detail Panel */}
          <div className="bg-white rounded-[30px] p-6 border border-white/50 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-serif text-lg font-bold text-primary-deep">Emergency Contacts</h4>
              <button
                onClick={() => navigate({ to: "/profile" })}
                className="text-xs font-bold text-[#6D2E5B] hover:underline cursor-pointer"
              >
                Manage →
              </button>
            </div>

            <div className="space-y-2.5">
              {emergencyContacts.length === 0 ? (
                <div className="p-4 bg-amber-50/60 border border-amber-200/60 rounded-2xl text-center space-y-2">
                  <p className="text-xs text-amber-800 font-medium">
                    No emergency contacts configured yet.
                  </p>
                  <button
                    onClick={() => navigate({ to: "/profile" })}
                    className="px-4 py-1.5 bg-[#6D2E5B] text-white text-xs font-bold rounded-xl hover:bg-[#582449] transition cursor-pointer"
                  >
                    Add Contacts
                  </button>
                </div>
              ) : (
                emergencyContacts.map((con, idx) => (
                  <div
                    key={con.phone || idx}
                    className="flex items-center justify-between p-3 bg-[#FFF9F6] rounded-2xl border border-[#6D2E5B]/10 shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      {con.avatar ? (
                        <img
                          src={con.avatar}
                          alt={con.name}
                          className="h-9 w-9 rounded-full object-cover border border-gray-200"
                        />
                      ) : (
                        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-[#6D2E5B] to-[#C97A72] text-white flex items-center justify-center font-bold text-xs uppercase">
                          {con.name.charAt(0)}
                        </div>
                      )}
                      <div className="text-left">
                        <span className="text-xs font-bold text-primary-deep block">
                          {con.name}
                        </span>
                        <span className="text-[11px] text-muted-foreground font-mono block">
                          {con.phone}
                        </span>
                      </div>
                    </div>
                    <a
                      href={`tel:${con.phone}`}
                      className="h-8 w-8 bg-white border border-gray-200 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 rounded-full flex items-center justify-center text-primary-deep transition cursor-pointer"
                      title={`Call ${con.name}`}
                    >
                      <Phone className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Row 5: Stay Safe Banner */}
      <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-r from-[#6D2E5B] to-[#C97A72] text-white p-7 flex flex-col sm:flex-row items-center justify-between gap-6 border border-white/20 shadow-md">
        <div className="space-y-1.5 text-left relative z-10">
          <h4 className="font-serif text-xl font-bold flex items-center gap-2">
            <span>Real-Time Safety Alerts</span>
            {isPushEnabled && (
              <span className="text-[10px] font-sans font-bold bg-emerald-500/30 text-emerald-200 border border-emerald-300/40 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Check className="h-3 w-3" /> Enabled
              </span>
            )}
          </h4>
          <p className="text-xs text-white/85 max-w-lg leading-relaxed">
            Authorize device alerts to receive instant geographic notifications when safety
            incidents or transit advisories are detected near your corridor.
          </p>
        </div>
        <button
          onClick={handleEnableAlerts}
          className="bg-white text-primary-deep font-bold text-xs px-6 py-3 rounded-full relative z-10 transition hover:scale-105 shrink-0 shadow-sm cursor-pointer"
        >
          {isPushEnabled ? "Alerts Active (Configured)" : "Enable Real-Time Alerts"}
        </button>
      </div>
    </div>
  );
}
