import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect, useRef, useCallback } from "react";
import { toast } from "sonner";
import {
  Shield,
  House,
  BadgeCheck,
  Map,
  ShieldCheck,
  Siren,
  MapPin,
  Microchip,
  Users,
  FileText,
  Menu,
  X,
  User,
  LogOut,
  Phone,
  Camera,
  Upload,
  Trash2,
  Lock,
  Plus,
  Edit2,
  Eye,
  EyeOff,
  BellRing,
  Heart,
  ChevronDown,
  Activity,
  CheckCircle2,
  Calendar,
  CloudLightning,
  Sparkles,
  Wifi,
  Battery,
  Send,
  Volume2,
  Search,
  Filter,
  Check,
  ArrowLeft,
  Navigation,
  Compass,
  AlertTriangle,
  Mic,
  VolumeX,
  Bell,
  EyeClosed,
} from "lucide-react";
import logoImg from "@/assets/logo.png";
import {
  SafetySpeechRecognizer,
  processVoiceCommand,
  isSpeechRecognitionSupported,
} from "@/lib/voice-assistant";
import sidebarImg from "@/assets/sidebar_image.jpg";
import avatar1 from "@/assets/avatar-1.jpg";

export const Route = createFileRoute("/mobile")({
  component: AndroidSimulatorPage,
});

type ScreenType =
  | "splash"
  | "onboarding"
  | "login"
  | "dashboard"
  | "safe_route"
  | "guardian"
  | "safety_map"
  | "alerts"
  | "intelligence"
  | "ride_verification"
  | "silent_sos"
  | "emergency_sos"
  | "zone_finder"
  | "incident_reporting"
  | "voice_assistant"
  | "community"
  | "notifications"
  | "profile";

function AndroidSimulatorPage() {
  const navigate = useNavigate();

  // Active Screen state machine
  const [activeScreen, setActiveScreen] = useState<ScreenType>("splash");
  const [prevScreen, setPrevScreen] = useState<ScreenType>("splash");
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Simulated GPS details
  const [latitude, setLatitude] = useState("22.5726");
  const [longitude, setLongitude] = useState("88.3639");

  // OCR scanning state
  const [scanState, setScanState] = useState<"idle" | "scanning" | "verified">("idle");
  const [scannedPlate, setScannedPlate] = useState("");

  // SOS States
  const [silentCountdown, setSilentCountdown] = useState(5);
  const [isCountdownRunning, setIsCountdownRunning] = useState(false);

  // Simulated Voice waveforms
  const [isListening, setIsListening] = useState(false);
  const [voiceMessages, setVoiceMessages] = useState<any[]>([
    {
      role: "assistant",
      text: "Hello Soham! I am SHEI, your safety companion. How can I help you today?",
    },
  ]);
  const [voiceInput, setVoiceInput] = useState("");

  // Notification states
  const [notificationsList, setNotificationsList] = useState([
    {
      id: "1",
      title: "Safety Alert",
      message: "High crowd density flagged in Sector V.",
      time: "10m ago",
      read: false,
    },
    {
      id: "2",
      title: "Journey Guardian",
      message: "Mom has started tracking your path.",
      time: "25m ago",
      read: false,
    },
    {
      id: "3",
      title: "Verification",
      message: "License plate WB06AB1234 verified successfully.",
      time: "1h ago",
      read: true,
    },
  ]);

  // Trusted contacts
  const [contacts, setContacts] = useState([
    { id: "c1", name: "Mom", relationship: "Mother", phone: "+91 98765 43210", avatar: "M" },
    { id: "c2", name: "Riya", relationship: "Sister", phone: "+91 98300 54321", avatar: "R" },
    { id: "c3", name: "Arjun", relationship: "Partner", phone: "+91 98044 11223", avatar: "A" },
  ]);
  const [isAddingContact, setIsAddingContact] = useState(false);
  const [newContact, setNewContact] = useState({ name: "", relationship: "Mother", phone: "" });

  // Incident reports
  const [incidents, setIncidents] = useState([
    {
      id: "1",
      title: "Street Light Outage",
      location: "Salt Lake Sec V",
      risk: "Medium",
      time: "2 hours ago",
    },
    {
      id: "2",
      title: "Harassment Reported",
      location: "Park Street Area",
      risk: "High",
      time: "1 day ago",
    },
  ]);
  const [newReport, setNewReport] = useState({ title: "", location: "", risk: "Medium" });

  // Geolocation auto-fill for simulator
  const triggerSimulatorAutofill = () => {
    toast.success("GPS coordinates updated to current location!");
    setLatitude("22.5804");
    setLongitude("88.4378");
  };

  const changeScreen = useCallback((screen: ScreenType) => {
    setActiveScreen((current) => {
      setPrevScreen(current);
      return screen;
    });
    setIsDrawerOpen(false);
  }, []);

  // Splash timeout
  useEffect(() => {
    if (activeScreen === "splash") {
      const timer = setTimeout(() => {
        changeScreen("onboarding");
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [activeScreen, changeScreen]);

  // Countdown timer for SOS
  useEffect(() => {
    let interval: any;
    if (isCountdownRunning && silentCountdown > 0) {
      interval = setInterval(() => {
        setSilentCountdown((c) => c - 1);
      }, 1000);
    } else if (silentCountdown === 0) {
      setIsCountdownRunning(false);
      changeScreen("emergency_sos");
    }
    return () => clearInterval(interval);
  }, [isCountdownRunning, silentCountdown, changeScreen]);

  const handleBack = () => {
    changeScreen(prevScreen);
  };

  const triggerScan = () => {
    setScanState("scanning");
    setScannedPlate("");
    setTimeout(() => {
      setScanState("verified");
      setScannedPlate("WB06AB1234");
      toast.success("Vehicle License Plate Verified! Score: 98%");
    }, 2000);
  };

  const recognizerRef = useRef<SafetySpeechRecognizer | null>(null);

  useEffect(() => {
    recognizerRef.current = new SafetySpeechRecognizer();
  }, []);

  const startMicrophoneListening = () => {
    if (!recognizerRef.current) return;
    setIsListening(true);
    toast.info(
      "Microphone listening... Speak emergency command ('Help me', 'Bachao', 'Safe Zone')",
    );

    recognizerRef.current.startListening(
      (res) => {
        setIsListening(false);
        setVoiceMessages((prev) => [
          ...prev,
          { role: "user", text: res.recognizedText },
          { role: "assistant", text: res.replyText },
        ]);
        if (res.action === "SOS") {
          changeScreen("silent_sos");
        } else if (res.action === "SAFE_ZONES") {
          changeScreen("zone_finder");
        } else if (res.action === "JOURNEY") {
          changeScreen("guardian");
        }
      },
      (err) => {
        setIsListening(false);
        toast.error(`Speech recognition: ${err}`);
      },
    );
  };

  const triggerVoiceCommand = () => {
    if (!voiceInput.trim()) return;
    const userText = voiceInput;
    setVoiceMessages((prev) => [...prev, { role: "user", text: userText }]);
    setVoiceInput("");

    const res = processVoiceCommand(userText);
    setVoiceMessages((prev) => [...prev, { role: "assistant", text: res.replyText }]);

    if (res.action === "SOS") {
      changeScreen("silent_sos");
    } else if (res.action === "SAFE_ZONES") {
      changeScreen("zone_finder");
    } else if (res.action === "JOURNEY") {
      changeScreen("guardian");
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF3ED] flex flex-col lg:flex-row items-center justify-center p-6 lg:gap-12 relative overflow-hidden">
      {/* Decorative Brand Circles */}
      <div className="absolute top-[-100px] left-[-100px] w-96 h-96 bg-gradient-to-br from-[#7B3F8C]/10 to-[#E7A89E]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-96 h-96 bg-gradient-to-br from-[#D8B7E8]/15 to-[#D46766]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Simulator Left Panel: Info & Dashboard Redirection */}
      <div className="max-w-md space-y-6 text-left relative z-10 lg:w-1/3">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="h-10 w-10 bg-white rounded-full border border-gray-200 flex items-center justify-center text-primary-deep shadow-sm hover:scale-105 transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <img src={logoImg} alt="SHEield Logo" className="h-10 w-10 object-contain" />
          <h1 className="font-serif text-2xl font-extrabold text-[#7B3F8C] tracking-tight">
            SHEield Android
          </h1>
        </div>

        <div className="space-y-3.5">
          <h2 className="text-xl font-bold text-slate-800 font-display">
            Premium Android Prototype
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Experience the design specs, micro-interactions, components grid, and routing triggers
            of the Android application directly in this premium browser sandbox.
          </p>
        </div>

        {/* Feature Index Controls */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-5 border border-white/60 shadow-sm space-y-3">
          <span className="text-[10px] font-extrabold text-[#7B3F8C] uppercase tracking-wider block">
            Simulator Quick Links
          </span>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              { label: "Dashboard", screen: "dashboard" as const },
              { label: "AI Safe Route", screen: "safe_route" as const },
              { label: "Silent SOS", screen: "silent_sos" as const },
              { label: "Ride OCR Scanner", screen: "ride_verification" as const },
              { label: "Voice SHEI", screen: "voice_assistant" as const },
              { label: "Safe Zones Map", screen: "zone_finder" as const },
            ].map((btn) => (
              <button
                key={btn.label}
                onClick={() => changeScreen(btn.screen)}
                className={`py-2 px-3 rounded-xl border text-left font-medium transition cursor-pointer ${
                  activeScreen === btn.screen
                    ? "bg-[#7B3F8C] text-white border-transparent shadow-sm"
                    : "bg-white hover:bg-slate-50 border-gray-100 text-slate-700"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        <div className="text-xs text-slate-500 flex flex-col gap-1 border-t border-gray-200/60 pt-4">
          <span>
            • Brand Accent colors: Primary Purple, Warm Ivory background, Accent Coral SOS.
          </span>
          <span>• Native Material 3 compose elements & screen navigation routing mapped.</span>
        </div>
      </div>

      {/* Simulator Right Panel: The Interactive Smartphone Device Mockup */}
      <div className="relative z-10 select-none">
        {/* Physical Smartphone Border Frame */}
        <div className="w-[380px] h-[780px] rounded-[55px] border-[12px] border-slate-900 bg-white shadow-2xl relative overflow-hidden flex flex-col">
          {/* Top Camera Notch/Dynamic Island */}
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-900 rounded-full z-50 flex items-center justify-end px-4">
            <div className="h-2 w-2 rounded-full bg-slate-800" />
          </div>

          {/* Android Status Bar */}
          <div className="h-9 bg-white/70 backdrop-blur-md px-6 flex items-center justify-between text-[11px] font-bold text-slate-700 select-none border-b border-gray-100/30 z-40 shrink-0">
            <span>10:24 AM</span>
            <div className="flex items-center gap-1.5">
              <Wifi className="h-3.5 w-3.5" />
              <Battery className="h-3.5 w-3.5" />
            </div>
          </div>

          {/* Android Left Navigation Drawer (Slides-out menu) */}
          <AnimatePresence>
            {isDrawerOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.4 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsDrawerOpen(false)}
                  className="absolute inset-0 bg-black z-40"
                />
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ type: "spring", bounce: 0.1, duration: 0.4 }}
                  className="absolute left-0 top-9 bottom-10 w-[270px] bg-white z-50 p-5 flex flex-col justify-between shadow-xl"
                >
                  <div className="space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                      <img src={logoImg} alt="SHEield Logo" className="h-9 w-9 object-contain" />
                      <div className="text-left leading-none">
                        <span className="font-serif text-lg font-bold text-[#7B3F8C] block">
                          SHEield AI
                        </span>
                        <span className="text-[9px] text-slate-400 font-extrabold uppercase mt-1 block">
                          Your Safety Shield
                        </span>
                      </div>
                    </div>

                    {/* Drawer Navigation Links */}
                    <nav className="space-y-1.5 text-left text-xs font-semibold text-slate-700">
                      {[
                        { label: "Home Dashboard", icon: House, screen: "dashboard" as const },
                        { label: "AI Safe Route", icon: Navigation, screen: "safe_route" as const },
                        {
                          label: "Journey Guardian",
                          icon: ShieldCheck,
                          screen: "guardian" as const,
                        },
                        {
                          label: "Ride Verification",
                          icon: BadgeCheck,
                          screen: "ride_verification" as const,
                        },
                        { label: "Live Safety Map", icon: Map, screen: "safety_map" as const },
                        { label: "Live Alerts Feed", icon: BellRing, screen: "alerts" as const },
                        {
                          label: "Incident Reporting",
                          icon: FileText,
                          screen: "incident_reporting" as const,
                        },
                        {
                          label: "Safety Insights",
                          icon: Microchip,
                          screen: "intelligence" as const,
                        },
                        { label: "Voice Assistant", icon: Mic, screen: "voice_assistant" as const },
                      ].map((link) => (
                        <button
                          key={link.label}
                          onClick={() => changeScreen(link.screen)}
                          className="w-full px-3.5 py-2.5 rounded-xl hover:bg-slate-50 flex items-center gap-3 transition cursor-pointer text-slate-700"
                        >
                          <link.icon className="h-4.5 w-4.5 text-[#7B3F8C]" />
                          <span>{link.label}</span>
                        </button>
                      ))}
                    </nav>
                  </div>

                  <button
                    onClick={() => changeScreen("login")}
                    className="w-full py-2.5 rounded-xl border border-red-100 hover:bg-red-50 text-red-600 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Log Out
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Main Simulated Screen Frame Content */}
          <div className="flex-1 overflow-hidden relative bg-[#FBF3ED]">
            <AnimatePresence mode="wait">
              {/* 1. Splash Screen */}
              {activeScreen === "splash" && (
                <motion.div
                  key="splash"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-gradient-to-b from-[#FBF3ED] to-[#D8B7E8]/70 flex flex-col items-center justify-center"
                >
                  <motion.div
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ repeat: Infinity, duration: 2.2 }}
                    className="h-24 w-24 rounded-full bg-white flex items-center justify-center shadow-lg border border-[#7B3F8C]/15"
                  >
                    <Shield className="h-14 w-14 text-[#7B3F8C]" />
                  </motion.div>
                  <h3 className="font-serif text-2xl font-bold mt-4 text-[#7B3F8C]">SHEield AI</h3>
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">
                    Your Safety, Our Priority
                  </span>
                </motion.div>
              )}

              {/* 2. Onboarding Screen */}
              {activeScreen === "onboarding" && (
                <motion.div
                  key="onboarding"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  className="absolute inset-0 p-6 flex flex-col justify-between items-center text-center bg-[#FBF3ED]"
                >
                  <div className="w-full flex items-center justify-between text-xs font-semibold text-slate-500">
                    <button
                      onClick={() => changeScreen("login")}
                      className="hover:text-slate-800 cursor-pointer"
                    >
                      Skip
                    </button>
                    <span>Step {onboardingStep} of 4</span>
                  </div>

                  <div className="space-y-6">
                    <div className="h-44 w-44 rounded-[32px] bg-white border border-[#D8B7E8]/30 flex items-center justify-center shadow-md mx-auto">
                      {onboardingStep === 1 && <Shield className="h-20 w-20 text-[#7B3F8C]" />}
                      {onboardingStep === 2 && <Map className="h-20 w-20 text-[#7B3F8C]" />}
                      {onboardingStep === 3 && <Siren className="h-20 w-20 text-[#7B3F8C]" />}
                      {onboardingStep === 4 && <Users className="h-20 w-20 text-[#7B3F8C]" />}
                    </div>

                    <div className="space-y-2 px-2">
                      <h3 className="text-xl font-bold text-slate-800 font-display">
                        {onboardingStep === 1 && "AI Safe Protection"}
                        {onboardingStep === 2 && "Lighting & Crowd Paths"}
                        {onboardingStep === 3 && "Silent SOS Signals"}
                        {onboardingStep === 4 && "Community Safety Circle"}
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {onboardingStep === 1 &&
                          "Autonomous safety guards tracking danger alerts around you."}
                        {onboardingStep === 2 &&
                          "AI Safe Route monitors crowd densities and maps lighting parameters."}
                        {onboardingStep === 3 &&
                          "Shake or click to notify contacts with live audio recording logs."}
                        {onboardingStep === 4 &&
                          "Share active incident logs with nearby verified user networks."}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (onboardingStep < 4) setOnboardingStep((s) => s + 1);
                      else changeScreen("login");
                    }}
                    className="w-full py-3 bg-[#7B3F8C] hover:bg-[#683276] text-white text-xs font-bold rounded-2xl cursor-pointer shadow-md transition"
                  >
                    {onboardingStep === 4 ? "Get Started" : "Next Screen"}
                  </button>
                </motion.div>
              )}

              {/* 3. Login Screen */}
              {activeScreen === "login" && (
                <motion.div
                  key="login"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 p-6 flex flex-col justify-center text-center space-y-6 bg-[#FBF3ED]"
                >
                  <div>
                    <h3 className="text-2xl font-bold font-display text-slate-800">Welcome Back</h3>
                    <p className="text-xs text-slate-500 mt-1">Access your AI safety companion</p>
                  </div>

                  <div className="space-y-4 text-left">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                        Email Address
                      </label>
                      <input
                        type="email"
                        defaultValue="soham@sheield.ai"
                        className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-xs outline-none focus:border-[#7B3F8C]/40"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                        Password
                      </label>
                      <input
                        type="password"
                        defaultValue="sohamghosh"
                        className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-xs outline-none focus:border-[#7B3F8C]/40"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => changeScreen("dashboard")}
                    className="w-full py-3 bg-[#7B3F8C] hover:bg-[#683276] text-white text-xs font-bold rounded-2xl cursor-pointer shadow-md transition"
                  >
                    Sign In Securely
                  </button>

                  <div className="relative my-1">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-200" />
                    </div>
                    <span className="relative bg-[#FBF3ED] px-3 text-[10px] font-bold text-slate-400">
                      OR
                    </span>
                  </div>

                  <div className="space-y-2">
                    <button
                      onClick={() => changeScreen("dashboard")}
                      className="w-full py-2.5 bg-white border border-gray-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-2xl cursor-pointer flex items-center justify-center gap-2 transition"
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                        />
                      </svg>
                      Continue with Google
                    </button>

                    <button
                      onClick={() => changeScreen("dashboard")}
                      className="w-full py-2.5 bg-white border border-gray-200 hover:bg-slate-50 text-[#7B3F8C] text-xs font-bold rounded-2xl cursor-pointer flex items-center justify-center gap-2 transition"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#7B3F8C]" />
                      Continue with Phone OTP
                    </button>
                  </div>
                </motion.div>
              )}

              {/* 4. Home Dashboard Screen */}
              {activeScreen === "dashboard" && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 p-4 space-y-4 overflow-y-auto pb-16 text-left"
                >
                  {/* Top Bar Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsDrawerOpen(true)}
                        className="p-1 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                      >
                        <Menu className="h-5 w-5 text-slate-700" />
                      </button>
                      <div className="leading-none">
                        <span className="text-[10px] text-slate-500 uppercase block font-extrabold">
                          WELCOME
                        </span>
                        <span className="text-lg font-bold text-slate-800 font-display block">
                          Soham 👋
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => changeScreen("notifications")}
                      className="h-9 w-9 bg-white border border-gray-100 rounded-full flex items-center justify-center relative cursor-pointer hover:scale-105 transition"
                    >
                      <Bell className="h-4.5 w-4.5 text-[#7B3F8C]" />
                      <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500" />
                    </button>
                  </div>

                  {/* AI Safety Score Gauge */}
                  <div
                    onClick={() => changeScreen("intelligence")}
                    className="w-full bg-white rounded-[28px] p-5 border border-gray-100 flex items-center gap-4 cursor-pointer hover:shadow-sm transition"
                  >
                    <div className="h-16 w-16 rounded-full bg-[#D8B7E8]/30 flex items-center justify-center text-xl font-serif font-extrabold text-[#7B3F8C]">
                      92
                    </div>
                    <div className="leading-tight">
                      <span className="font-bold text-slate-800 text-sm block">
                        AI Safety Score
                      </span>
                      <span className="text-[10px] text-emerald-600 font-bold block mt-1">
                        Highly Secured Area
                      </span>
                    </div>
                  </div>

                  {/* Stats Cards */}
                  <div className="grid grid-cols-2 gap-3 text-left">
                    <div className="bg-white p-3.5 rounded-2xl border border-gray-100 leading-tight">
                      <span className="text-[9px] text-slate-400 font-extrabold uppercase block">
                        SAFE TRIP LOGS
                      </span>
                      <span className="text-xl font-bold text-[#7B3F8C] block mt-1.5">12</span>
                    </div>
                    <div className="bg-white p-3.5 rounded-2xl border border-gray-100 leading-tight">
                      <span className="text-[9px] text-slate-400 font-extrabold uppercase block">
                        SOS SMS CONTACTS
                      </span>
                      <span className="text-xl font-bold text-[#7B3F8C] block mt-1.5">
                        3 Connected
                      </span>
                    </div>
                  </div>

                  {/* Quick Access Menu Grid */}
                  <div className="grid grid-cols-2 gap-3 text-center">
                    {[
                      {
                        label: "AI Safe Route",
                        icon: Navigation,
                        screen: "safe_route" as const,
                        color: "bg-[#7B3F8C]/5",
                      },
                      {
                        label: "Journey Guardian",
                        icon: ShieldCheck,
                        screen: "guardian" as const,
                        color: "bg-[#7B3F8C]/5",
                      },
                      {
                        label: "Ride Scanner",
                        icon: BadgeCheck,
                        screen: "ride_verification" as const,
                        color: "bg-[#7B3F8C]/5",
                      },
                      {
                        label: "Safe Zones map",
                        icon: MapPin,
                        screen: "zone_finder" as const,
                        color: "bg-[#7B3F8C]/5",
                      },
                      {
                        label: "Voice SHEI",
                        icon: Mic,
                        screen: "voice_assistant" as const,
                        color: "bg-[#7B3F8C]/5",
                      },
                      {
                        label: "Report Danger",
                        icon: FileText,
                        screen: "incident_reporting" as const,
                        color: "bg-[#7B3F8C]/5",
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        onClick={() => changeScreen(item.screen)}
                        className={`p-4 rounded-3xl border border-transparent bg-white hover:border-[#7B3F8C]/20 cursor-pointer transition flex flex-col items-center`}
                      >
                        <div className="h-10 w-10 bg-[#7B3F8C]/10 rounded-full flex items-center justify-center mb-2">
                          <item.icon className="h-5 w-5 text-[#7B3F8C]" />
                        </div>
                        <span className="text-xs font-semibold text-slate-700">{item.label}</span>
                      </div>
                    ))}
                  </div>

                  {/* Silent SOS bottom Card */}
                  <div
                    onClick={() => changeScreen("silent_sos")}
                    className="w-full bg-[#D46766] hover:bg-[#c25958] text-white p-5 rounded-3xl cursor-pointer transition shadow-md"
                  >
                    <h4 className="font-bold text-sm">Trigger Silent SOS</h4>
                    <p className="text-[10px] text-white/80 mt-1 leading-snug">
                      Shake phone, press power button, or ask Voice SHEI to notify emergency
                      contacts.
                    </p>
                  </div>
                </motion.div>
              )}

              {/* 5. AI Safe Route Screen */}
              {activeScreen === "safe_route" && (
                <motion.div
                  key="safe_route"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 p-4 space-y-4 flex flex-col text-left"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleBack}
                      className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      <ArrowLeft className="h-5 w-5 text-slate-700" />
                    </button>
                    <h3 className="text-lg font-serif font-bold text-[#7B3F8C]">AI Safe Route</h3>
                  </div>

                  {/* Input path fields */}
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      readOnly
                      value="Current Location: Sector V"
                      className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-xs outline-none text-slate-700"
                    />
                    <input
                      type="text"
                      placeholder="Enter Destination (e.g. Park Street)"
                      defaultValue="Park Street, Kolkata"
                      className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 text-xs outline-none focus:border-[#7B3F8C]/40 text-slate-700"
                    />
                  </div>

                  {/* Custom Route Parameters Info */}
                  <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-semibold text-slate-500 bg-white p-2.5 rounded-xl border border-gray-100">
                    <div>
                      <span className="block text-[#7B3F8C] font-bold">Lighting</span>
                      <span className="text-[9px]">95% (Safe)</span>
                    </div>
                    <div>
                      <span className="block text-[#7B3F8C] font-bold">Crowd</span>
                      <span className="text-[9px]">Dense (Safe)</span>
                    </div>
                    <div>
                      <span className="block text-[#7B3F8C] font-bold">Crime Rate</span>
                      <span className="text-[9px]">Low Score</span>
                    </div>
                  </div>

                  {/* Map mockup */}
                  <div className="w-full bg-slate-800 rounded-3xl flex-1 flex items-center justify-center text-white text-xs relative overflow-hidden">
                    {/* Simulated SVG Route Drawing */}
                    <div className="absolute inset-0 bg-[#FBF3ED]">
                      <svg className="w-full h-full" viewBox="0 0 200 300">
                        {/* Safe Zone Radius */}
                        <circle
                          cx="100"
                          cy="150"
                          r="80"
                          fill="#7B3F8C"
                          fillOpacity="0.04"
                          stroke="#7B3F8C"
                          strokeDasharray="3,3"
                        />
                        {/* Start Node */}
                        <circle cx="50" cy="80" r="6" fill="#7B3F8C" />
                        <text x="60" y="83" fontSize="8" fill="#23161F" fontWeight="bold">
                          Sector V
                        </text>
                        {/* End Node */}
                        <circle cx="150" cy="220" r="6" fill="#D46766" />
                        <text x="100" y="235" fontSize="8" fill="#23161F" fontWeight="bold">
                          Park Street
                        </text>
                        {/* Safest Route path */}
                        <path
                          d="M 50 80 Q 110 100 120 180 T 150 220"
                          fill="transparent"
                          stroke="#7B3F8C"
                          strokeWidth="4"
                        />
                        {/* Dangerous path */}
                        <path
                          d="M 50 80 L 150 220"
                          fill="transparent"
                          stroke="#D46766"
                          strokeWidth="2"
                          strokeDasharray="4,4"
                        />
                      </svg>
                      <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg text-[9px] font-bold text-slate-700 shadow-sm border border-gray-100">
                        ⚡ AI Safest recommended route mapped
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => changeScreen("guardian")}
                    className="w-full py-3 bg-[#7B3F8C] hover:bg-[#683276] text-white text-xs font-bold rounded-2xl cursor-pointer shadow-md transition"
                  >
                    Start Navigation Path
                  </button>
                </motion.div>
              )}

              {/* 6. Journey Guardian Screen */}
              {activeScreen === "guardian" && (
                <motion.div
                  key="guardian"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 p-6 flex flex-col justify-between items-center text-center bg-[#FBF3ED]"
                >
                  <div className="w-full flex items-center gap-3 text-left">
                    <button
                      onClick={handleBack}
                      className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      <ArrowLeft className="h-5 w-5 text-slate-700" />
                    </button>
                    <h3 className="text-lg font-serif font-bold text-[#7B3F8C]">
                      Journey Guardian
                    </h3>
                  </div>

                  {/* Pulser tracking logo */}
                  <div className="space-y-6">
                    <div className="relative">
                      <motion.div
                        animate={{ scale: [1, 1.2, 1], opacity: [0.6, 0.2, 0.6] }}
                        transition={{ repeat: Infinity, duration: 2.2 }}
                        className="absolute inset-0 bg-[#7B3F8C] rounded-full blur-xl"
                      />
                      <div className="h-40 w-40 rounded-full bg-white relative z-10 flex items-center justify-center border-4 border-[#7B3F8C]/10 shadow-lg">
                        <ShieldCheck className="h-20 w-20 text-[#7B3F8C]" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-emerald-600 font-extrabold text-[11px] uppercase tracking-wider block">
                        ● LIVE SAFETY BROADCAST ACTIVE
                      </span>
                      <h4 className="text-md font-bold text-slate-800">
                        Guardian contacts connected
                      </h4>
                      <p className="text-xs text-slate-500 max-w-[240px] mx-auto">
                        Mom, Riya, and Arjun are currently tracking your location coords and live
                        route details.
                      </p>
                    </div>
                  </div>

                  <div className="w-full space-y-3">
                    <div
                      onClick={() => changeScreen("emergency_sos")}
                      className="w-full py-3 bg-[#D46766] hover:bg-[#c25958] text-white text-xs font-bold rounded-2xl cursor-pointer shadow-md transition"
                    >
                      Trigger Immediate SOS
                    </div>
                    <button
                      onClick={() => changeScreen("dashboard")}
                      className="w-full py-3 bg-white border border-gray-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-2xl cursor-pointer transition"
                    >
                      End Active Journey Guardian
                    </button>
                  </div>
                </motion.div>
              )}

              {/* 7. Live Safety Map */}
              {activeScreen === "safety_map" && (
                <motion.div
                  key="safety_map"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 p-4 space-y-4 flex flex-col text-left"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleBack}
                      className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      <ArrowLeft className="h-5 w-5 text-slate-700" />
                    </button>
                    <h3 className="text-lg font-serif font-bold text-[#7B3F8C]">Live Safety Map</h3>
                  </div>

                  <div className="w-full bg-[#FFF9F6] border border-gray-100 rounded-3xl flex-1 relative overflow-hidden flex items-center justify-center">
                    {/* Simulated Map image */}
                    <div className="absolute inset-0 bg-[#FBF3ED]">
                      <svg className="w-full h-full" viewBox="0 0 200 300">
                        {/* AI Safe radius overlay */}
                        <circle
                          cx="100"
                          cy="140"
                          r="70"
                          fill="#7B3F8C"
                          fillOpacity="0.04"
                          stroke="#7B3F8C"
                          strokeWidth="1"
                          strokeDasharray="4,4"
                        />
                        {/* Hospitals pins */}
                        <circle cx="70" cy="110" r="5" fill="#4CAF50" />
                        <text x="80" y="113" fontSize="7" fill="#645660" fontWeight="bold">
                          Hospital
                        </text>
                        {/* Police pins */}
                        <circle cx="140" cy="160" r="5" fill="#7B3F8C" />
                        <text x="120" y="172" fontSize="7" fill="#645660" fontWeight="bold">
                          Police Station
                        </text>
                        {/* High risk heat zone */}
                        <circle cx="100" cy="220" r="30" fill="#D46766" fillOpacity="0.12" />
                        <circle cx="100" cy="220" r="4" fill="#D46766" />
                        <text x="90" y="212" fontSize="7" fill="#D46766" fontWeight="bold">
                          Heat Zone
                        </text>
                      </svg>
                    </div>
                    <div className="absolute bottom-2 left-2 right-2 bg-white/95 backdrop-blur-sm p-3 rounded-2xl shadow-sm border border-gray-100 text-[10px] text-slate-600 leading-tight">
                      <span className="font-bold text-slate-800 block mb-0.5">
                        Safety Index: 92/100
                      </span>
                      1 Police Station, 1 Hospital, and 3 emergency safe spaces found in range.
                    </div>
                  </div>
                </motion.div>
              )}

              {/* 8. Live Alerts */}
              {activeScreen === "alerts" && (
                <motion.div
                  key="alerts"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 p-4 space-y-4 flex flex-col text-left"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handleBack}
                        className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer"
                      >
                        <ArrowLeft className="h-5 w-5 text-slate-700" />
                      </button>
                      <h3 className="text-lg font-serif font-bold text-[#7B3F8C]">
                        Live Safety Alerts
                      </h3>
                    </div>
                    <Filter className="h-4.5 w-4.5 text-slate-500" />
                  </div>

                  <div className="flex gap-2 text-[10px] font-bold">
                    {["All", "High Risk", "Moderate", "Safe Zones"].map((tab, idx) => (
                      <span
                        key={tab}
                        className={`px-3 py-1 rounded-full border ${
                          idx === 0
                            ? "bg-[#7B3F8C] text-white border-transparent"
                            : "bg-white text-slate-500 border-gray-100"
                        }`}
                      >
                        {tab}
                      </span>
                    ))}
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-3.5">
                    {[
                      {
                        title: "Harassment Reported",
                        loc: "Park Street Area, Kolkata",
                        time: "10 min ago",
                        risk: "High",
                        dist: "1.2 km away",
                      },
                      {
                        title: "Crowd density Warning",
                        loc: "Salt Lake Sector V",
                        time: "25 min ago",
                        risk: "Medium",
                        dist: "0.4 km away",
                      },
                      {
                        title: "Women Shelter Verified",
                        loc: "City Centre, Salt Lake",
                        time: "1 hour ago",
                        risk: "Safe Zone",
                        dist: "2.8 km away",
                      },
                    ].map((alert) => (
                      <div
                        key={alert.title}
                        className="bg-white border border-gray-100 p-4 rounded-2xl flex items-start gap-3 hover:shadow-sm transition"
                      >
                        <div
                          className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${
                            alert.risk === "High"
                              ? "bg-red-50 text-red-500"
                              : alert.risk === "Medium"
                                ? "bg-amber-50 text-amber-500"
                                : "bg-emerald-50 text-emerald-500"
                          }`}
                        >
                          <AlertTriangle className="h-4.5 w-4.5" />
                        </div>
                        <div className="leading-tight text-xs space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-800">{alert.title}</span>
                            <span
                              className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-full ${
                                alert.risk === "High"
                                  ? "bg-red-100 text-red-700"
                                  : alert.risk === "Medium"
                                    ? "bg-amber-100 text-amber-700"
                                    : "bg-emerald-100 text-emerald-700"
                              }`}
                            >
                              {alert.risk}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500 block">{alert.loc}</span>
                          <div className="flex items-center gap-2 text-[9px] text-slate-400 font-semibold pt-1">
                            <span>{alert.time}</span>
                            <span>•</span>
                            <span>{alert.dist}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* 9. AI Safety Intelligence */}
              {activeScreen === "intelligence" && (
                <motion.div
                  key="intelligence"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 p-4 space-y-4 flex flex-col text-left overflow-y-auto"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleBack}
                      className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      <ArrowLeft className="h-5 w-5 text-slate-700" />
                    </button>
                    <h3 className="text-lg font-serif font-bold text-[#7B3F8C]">
                      AI Safety Intelligence
                    </h3>
                  </div>

                  <div className="bg-white rounded-[28px] p-6 border border-gray-100 text-center space-y-4">
                    <span className="text-[10px] font-extrabold text-[#7B3F8C] uppercase tracking-wider block">
                      PERSONAL SECURITY FACTOR
                    </span>
                    <div className="h-32 w-32 rounded-full border-8 border-[#7B3F8C]/15 border-t-[#7B3F8C] mx-auto flex flex-col items-center justify-center">
                      <span className="text-3xl font-extrabold text-[#7B3F8C]">92%</span>
                      <span className="text-[8px] text-slate-400 font-bold uppercase mt-0.5">
                        Active Score
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 max-w-[200px] mx-auto leading-relaxed">
                      Your travel index score rose by 3% this week based on verified paths.
                    </p>
                  </div>

                  <div className="bg-white rounded-[28px] p-5 border border-gray-100 space-y-3">
                    <span className="text-[10px] font-extrabold text-[#7B3F8C] uppercase tracking-wider block">
                      WEEKLY SAFETY SCORE TRENDS
                    </span>
                    <div className="h-28 w-full flex items-end justify-between px-2 pt-4">
                      {[75, 82, 80, 88, 92, 90, 92].map((height, i) => (
                        <div key={i} className="flex flex-col items-center gap-1.5 w-6">
                          <div
                            className="w-full bg-gradient-to-t from-[#7B3F8C]/40 to-[#7B3F8C] rounded-t-lg transition-all"
                            style={{ height: `${height * 0.6}px` }}
                          />
                          <span className="text-[8px] text-slate-400 font-bold">
                            M T W T F S S"[i]
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* 10. Ride Verification */}
              {activeScreen === "ride_verification" && (
                <motion.div
                  key="ride_verification"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 p-4 space-y-4 flex flex-col text-left"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleBack}
                      className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      <ArrowLeft className="h-5 w-5 text-slate-700" />
                    </button>
                    <h3 className="text-lg font-serif font-bold text-[#7B3F8C]">
                      Ride Verification
                    </h3>
                  </div>

                  {/* Scanner Frame View */}
                  <div className="w-full flex-1 bg-slate-950 rounded-3xl relative overflow-hidden flex flex-col justify-between p-4 text-center border-2 border-[#7B3F8C]/15">
                    {/* Corner Scanning Brackets */}
                    <div className="absolute top-8 left-8 w-6 h-6 border-t-2 border-l-2 border-white" />
                    <div className="absolute top-8 right-8 w-6 h-6 border-t-2 border-r-2 border-white" />
                    <div className="absolute bottom-8 left-8 w-6 h-6 border-b-2 border-l-2 border-white" />
                    <div className="absolute bottom-8 right-8 w-6 h-6 border-b-2 border-r-2 border-white" />

                    {/* Scanning red target line */}
                    {scanState === "scanning" && (
                      <motion.div
                        animate={{ y: [0, 200, 0] }}
                        transition={{ repeat: Infinity, duration: 1.8, ease: "linear" }}
                        className="absolute left-6 right-6 h-0.5 bg-red-500 z-10"
                      />
                    )}

                    <div className="text-[10px] text-white/70 font-semibold pt-4 relative z-20">
                      PLACE VEHICLE LICENSE PLATE INSIDE BOX
                    </div>

                    {scanState === "verified" && (
                      <div className="bg-white/95 backdrop-blur-sm p-4 rounded-2xl mx-auto max-w-[240px] text-left space-y-2 border border-emerald-100 shadow-md">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-800 text-xs">{scannedPlate}</span>
                          <span className="text-[8px] font-extrabold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full uppercase">
                            Verified
                          </span>
                        </div>
                        <div className="text-[9px] text-slate-500 leading-tight space-y-0.5">
                          <span>Driver Name: Rahul Das</span>
                          <span className="block">Safety Rating Factor: 98%</span>
                          <span className="block">Uber Provider verified</span>
                        </div>
                      </div>
                    )}

                    <button
                      onClick={triggerScan}
                      disabled={scanState === "scanning"}
                      className="w-full py-2.5 bg-white/20 hover:bg-white/30 active:scale-95 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                    >
                      {scanState === "scanning" ? "Scanning Plate..." : "Start Plate Scan"}
                    </button>
                  </div>

                  <button
                    onClick={() => changeScreen("guardian")}
                    disabled={scanState !== "verified"}
                    className="w-full py-3 bg-[#7B3F8C] disabled:opacity-50 text-white text-xs font-bold rounded-2xl shadow-md transition"
                  >
                    Confirm & Start Guarded Journey
                  </button>
                </motion.div>
              )}

              {/* 11. Silent SOS */}
              {activeScreen === "silent_sos" && (
                <motion.div
                  key="silent_sos"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 p-6 flex flex-col justify-between items-center text-center bg-[#FBF3ED]"
                >
                  <div className="w-full flex items-center gap-3 text-left">
                    <button
                      onClick={handleBack}
                      className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      <ArrowLeft className="h-5 w-5 text-slate-700" />
                    </button>
                    <h3 className="text-lg font-serif font-bold text-[#7B3F8C]">
                      Silent SOS Trigger
                    </h3>
                  </div>

                  <div className="space-y-6">
                    <div className="relative">
                      <motion.div
                        animate={{ scale: isCountdownRunning ? [1, 1.25, 1] : 1 }}
                        transition={{ repeat: Infinity, duration: 1 }}
                        className="h-44 w-44 rounded-full bg-gradient-to-br from-[#D46766] to-[#7B3F8C] text-white flex flex-col items-center justify-center shadow-lg cursor-pointer select-none"
                        onClick={() => {
                          setIsCountdownRunning(true);
                          setSilentCountdown(5);
                        }}
                      >
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-white/80">
                          SOS
                        </span>
                        <span className="text-5xl font-extrabold font-serif mt-1">
                          {isCountdownRunning ? silentCountdown : "SOS"}
                        </span>
                      </motion.div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-sm font-bold text-slate-800">
                        {isCountdownRunning
                          ? "Alert Broadcasting in..."
                          : "Tap Button to Broadcast"}
                      </h4>
                      <p className="text-xs text-slate-500 max-w-[200px] mx-auto">
                        {isCountdownRunning
                          ? "SMS notifications will be sent to Mom, Riya, and Arjun containing your current coordinates."
                          : "This sends a silent signal with active location. Shake phone or say helper command to activate."}
                      </p>
                    </div>
                  </div>

                  {isCountdownRunning ? (
                    <button
                      onClick={() => {
                        setIsCountdownRunning(false);
                        setSilentCountdown(5);
                        toast.error("SOS Alert Broadcast Cancelled.");
                      }}
                      className="w-full py-3 bg-[#23161F] text-white text-xs font-bold rounded-2xl cursor-pointer shadow-md transition"
                    >
                      Cancel SOS Timer
                    </button>
                  ) : (
                    <button
                      onClick={() => changeScreen("emergency_sos")}
                      className="w-full py-3 bg-[#D46766] hover:bg-[#c25958] text-white text-xs font-bold rounded-2xl cursor-pointer shadow-md transition"
                    >
                      Instant Alert Trigger
                    </button>
                  )}
                </motion.div>
              )}

              {/* 12. Emergency SOS Screen */}
              {activeScreen === "emergency_sos" && (
                <motion.div
                  key="emergency_sos"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 p-6 flex flex-col justify-between items-center text-center bg-[#D46766] text-white"
                >
                  <div className="w-full text-left">
                    <span className="text-[10px] font-extrabold tracking-widest text-white/70 uppercase">
                      ALERT STATUS
                    </span>
                    <h3 className="text-xl font-bold mt-0.5">EMERGENCY SOS ACTIVE</h3>
                  </div>

                  <div className="space-y-6">
                    <div className="h-32 w-32 rounded-full border-8 border-white/20 border-t-white flex items-center justify-center animate-spin-slow">
                      <Siren className="h-14 w-14 text-white" />
                    </div>

                    <div className="space-y-2 text-xs text-white/95">
                      <div className="flex items-center justify-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-white animate-ping" />
                        <span>
                          GPS Coordinates: {latitude}, {longitude}
                        </span>
                      </div>
                      <span className="block opacity-90">
                        SMS notifications Broadcasted successfully
                      </span>
                      <span className="block opacity-90">Audio Safety log recorder: Active</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      changeScreen("dashboard");
                      toast.success("Emergency SOS Signal Terminated.");
                    }}
                    className="w-full py-3 bg-white text-[#D46766] text-xs font-extrabold rounded-2xl cursor-pointer shadow-lg active:scale-99 transition"
                  >
                    Cancel / Terminate Alert
                  </button>
                </motion.div>
              )}

              {/* 13. Safe Zone Finder Screen */}
              {activeScreen === "zone_finder" && (
                <motion.div
                  key="zone_finder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 p-4 space-y-4 flex flex-col text-left"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleBack}
                      className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      <ArrowLeft className="h-5 w-5 text-slate-700" />
                    </button>
                    <h3 className="text-lg font-serif font-bold text-[#7B3F8C]">
                      Safe Zone Finder
                    </h3>
                  </div>

                  <div className="bg-white rounded-3xl p-4 border border-gray-100 flex items-center gap-2">
                    <Search className="h-4.5 w-4.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search safe cafe, metro, police..."
                      defaultValue="Metro Stations near Kolkata"
                      className="bg-transparent text-xs w-full outline-none text-slate-700"
                    />
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-3">
                    {[
                      {
                        name: "Kolkata Police HQ Hub",
                        type: "Police Station",
                        dist: "0.8 km",
                        rating: "5.0/5",
                      },
                      {
                        name: "Sector V Metro safe station",
                        type: "Metro Station",
                        dist: "0.2 km",
                        rating: "4.8/5",
                      },
                      {
                        name: "Blue Mug Women Safe Cafe",
                        type: "Cafe / Pharmacy",
                        dist: "1.1 km",
                        rating: "4.9/5",
                      },
                    ].map((zone) => (
                      <div
                        key={zone.name}
                        className="bg-white border border-gray-100 p-4.5 rounded-2xl flex items-center justify-between hover:shadow-sm transition"
                      >
                        <div className="leading-tight text-xs space-y-1 text-left">
                          <span className="font-bold text-slate-800 block">{zone.name}</span>
                          <span className="text-[10px] text-slate-500 font-semibold px-2 py-0.5 bg-gray-100 rounded-full inline-block">
                            {zone.type}
                          </span>
                        </div>
                        <div className="text-right leading-tight text-[10px] font-bold text-slate-700">
                          <span>{zone.dist}</span>
                          <span className="block text-amber-500 mt-1">★ {zone.rating}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* 14. AI Incident Reporting */}
              {activeScreen === "incident_reporting" && (
                <motion.div
                  key="incident_reporting"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 p-4 space-y-4 flex flex-col text-left overflow-y-auto"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleBack}
                      className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      <ArrowLeft className="h-5 w-5 text-slate-700" />
                    </button>
                    <h3 className="text-lg font-serif font-bold text-[#7B3F8C]">Report Incident</h3>
                  </div>

                  <div className="space-y-4 text-xs font-semibold text-slate-700">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500">Incident Details</label>
                      <textarea
                        rows={4}
                        placeholder="Provide details about harassment, poor lighting, or crowd risk..."
                        value={newReport.title}
                        onChange={(e) => setNewReport({ ...newReport, title: e.target.value })}
                        className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 outline-none focus:border-[#7B3F8C]/40 text-slate-700 resize-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500">Location Tag</label>
                      <input
                        type="text"
                        placeholder="Street, City name"
                        value={newReport.location}
                        onChange={(e) => setNewReport({ ...newReport, location: e.target.value })}
                        className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 outline-none focus:border-[#7B3F8C]/40 text-slate-700"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500">Risk Threshold</label>
                      <select
                        value={newReport.risk}
                        onChange={(e) => setNewReport({ ...newReport, risk: e.target.value })}
                        className="w-full bg-white border border-gray-100 rounded-xl px-4 py-3 outline-none focus:border-[#7B3F8C]/40 text-slate-700"
                      >
                        <option value="High">High Risk</option>
                        <option value="Medium">Medium Risk</option>
                        <option value="Low">Low Risk</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => toast.success("Photo attachment selected.")}
                        className="py-2.5 rounded-xl border border-gray-200 text-slate-600 bg-white hover:bg-slate-50 flex items-center justify-center gap-1.5 cursor-pointer transition"
                      >
                        <Camera className="h-4 w-4" /> Add Photo
                      </button>
                      <button
                        type="button"
                        onClick={() => toast.success("Voice recording attachment enabled.")}
                        className="py-2.5 rounded-xl border border-gray-200 text-slate-600 bg-white hover:bg-slate-50 flex items-center justify-center gap-1.5 cursor-pointer transition"
                      >
                        <Mic className="h-4 w-4" /> Add Voice
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (!newReport.title || !newReport.location) {
                          toast.error("Please fill in incident description and location.");
                          return;
                        }
                        setIncidents([
                          {
                            id: Date.now().toString(),
                            title: newReport.title,
                            location: newReport.location,
                            risk: newReport.risk,
                            time: "Just now",
                          },
                          ...incidents,
                        ]);
                        toast.success("Incident Report submitted anonymously!");
                        setNewReport({ title: "", location: "", risk: "Medium" });
                        changeScreen("dashboard");
                      }}
                      className="w-full py-3 bg-[#7B3F8C] hover:bg-[#683276] text-white text-xs font-bold rounded-2xl cursor-pointer shadow-md transition"
                    >
                      Submit Anonymous Report
                    </button>
                  </div>
                </motion.div>
              )}

              {/* 15. Voice Assistant Screen */}
              {activeScreen === "voice_assistant" && (
                <motion.div
                  key="voice_assistant"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 p-4 space-y-4 flex flex-col text-left justify-between"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleBack}
                      className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      <ArrowLeft className="h-5 w-5 text-slate-700" />
                    </button>
                    <h3 className="text-lg font-serif font-bold text-[#7B3F8C]">
                      AI Voice Assistant
                    </h3>
                  </div>

                  {/* Messages box */}
                  <div className="flex-1 overflow-y-auto space-y-3.5 px-1 py-2">
                    {voiceMessages.map((msg, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-2xl text-xs max-w-[80%] leading-relaxed ${
                          msg.role === "assistant"
                            ? "bg-white border border-gray-100 text-slate-700 mr-auto text-left"
                            : "bg-[#7B3F8C] text-white ml-auto text-left shadow-sm"
                        }`}
                      >
                        {msg.text}
                      </div>
                    ))}
                  </div>

                  {/*Waveform and Input */}
                  <div className="space-y-4 pt-2">
                    {isListening && (
                      <div className="h-10 w-full flex items-center justify-center gap-1">
                        {[1, 2, 3, 4, 5, 4, 3, 2, 1].map((h, i) => (
                          <motion.div
                            key={i}
                            animate={{ height: [12, h * 6, 12] }}
                            transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.08 }}
                            className="w-1 bg-[#7B3F8C] rounded-full"
                          />
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        onClick={startMicrophoneListening}
                        className={`h-10 w-10 rounded-xl flex items-center justify-center transition cursor-pointer shadow-md ${
                          isListening
                            ? "bg-red-500 text-white animate-pulse"
                            : "bg-gray-100 text-[#7B3F8C] hover:bg-gray-200"
                        }`}
                        title="Tap to speak emergency command"
                      >
                        <Mic className="h-4.5 w-4.5" />
                      </button>
                      <input
                        type="text"
                        placeholder="Say or type 'SOS', 'Locate zones'..."
                        value={voiceInput}
                        onChange={(e) => setVoiceInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && triggerVoiceCommand()}
                        className="flex-1 bg-white border border-gray-100 rounded-xl px-4 py-3 text-xs outline-none focus:border-[#7B3F8C]/40 text-slate-700"
                      />
                      <button
                        onClick={triggerVoiceCommand}
                        className="h-10 w-10 bg-[#7B3F8C] hover:bg-[#683276] text-white rounded-xl flex items-center justify-center shadow-md transition cursor-pointer"
                      >
                        <Send className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* 16. Community Safety Screen */}
              {activeScreen === "community" && (
                <motion.div
                  key="community"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 p-4 space-y-4 flex flex-col text-left"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleBack}
                      className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      <ArrowLeft className="h-5 w-5 text-slate-700" />
                    </button>
                    <h3 className="text-lg font-serif font-bold text-[#7B3F8C]">
                      Community Safety
                    </h3>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-3.5">
                    {incidents.map((incident) => (
                      <div
                        key={incident.id}
                        className="bg-white border border-gray-100 p-4 rounded-2xl leading-tight space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800 text-xs block">
                            {incident.title}
                          </span>
                          <span className="text-[8px] font-extrabold uppercase px-2 py-0.5 bg-red-100 text-red-700 rounded-full">
                            {incident.risk} Risk
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500 block">
                          {incident.location} • {incident.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* 17. Notifications Screen */}
              {activeScreen === "notifications" && (
                <motion.div
                  key="notifications"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 p-4 space-y-4 flex flex-col text-left"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleBack}
                      className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      <ArrowLeft className="h-5 w-5 text-slate-700" />
                    </button>
                    <h3 className="text-lg font-serif font-bold text-[#7B3F8C]">
                      Safety Notifications
                    </h3>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-3">
                    {notificationsList.map((notif) => (
                      <div
                        key={notif.id}
                        className={`p-4 rounded-2xl border transition ${
                          notif.read
                            ? "bg-white/60 border-gray-100"
                            : "bg-white border-[#7B3F8C]/15 shadow-sm"
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-extrabold text-[#7B3F8C] uppercase">
                          <span>{notif.title}</span>
                          <span className="text-slate-400">{notif.time}</span>
                        </div>
                        <p className="text-xs font-semibold text-slate-700 mt-1 leading-snug">
                          {notif.message}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* 18. Profile Screen */}
              {activeScreen === "profile" && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 p-6 flex flex-col justify-between items-center text-center bg-[#FBF3ED] overflow-y-auto pb-16"
                >
                  <div className="w-full flex items-center gap-3 text-left">
                    <button
                      onClick={handleBack}
                      className="p-1 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      <ArrowLeft className="h-5 w-5 text-slate-700" />
                    </button>
                    <h3 className="text-lg font-serif font-bold text-[#7B3F8C]">My Profile</h3>
                  </div>

                  <div className="space-y-4 my-4 w-full">
                    <div className="h-24 w-24 rounded-full bg-[#7B3F8C]/15 flex items-center justify-center font-serif text-2xl font-bold text-[#7B3F8C] mx-auto border-2 border-[#7B3F8C]/10">
                      SG
                    </div>
                    <div className="leading-tight">
                      <h4 className="text-lg font-bold text-slate-800">Soham Ghosh</h4>
                      <span className="text-[10px] text-emerald-600 font-bold block mt-1">
                        Verified Member
                      </span>
                    </div>

                    <div className="bg-white border border-gray-100 rounded-2xl p-4 text-left text-xs font-semibold text-slate-700 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Email</span>
                        <span>soham@sheield.ai</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Mobile</span>
                        <span>+91 98765 43210</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">DOB</span>
                        <span>1998-07-21</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => changeScreen("login")}
                    className="w-full py-3 bg-[#D46766] hover:bg-[#c25958] text-white text-xs font-bold rounded-2xl cursor-pointer shadow-md transition"
                  >
                    Log Out Securly
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Android Navigation Tab Bar (Bottom) */}
          <div className="h-14 bg-white border-t border-gray-100 flex items-center justify-around text-slate-400 select-none relative z-30 shrink-0">
            {[
              { icon: House, screen: "dashboard" as const, label: "Home" },
              { icon: Map, screen: "safety_map" as const, label: "Map" },
              { icon: Siren, screen: "silent_sos" as const, label: "SOS", isSos: true },
              { icon: Bell, screen: "alerts" as const, label: "Alerts" },
              { icon: User, screen: "profile" as const, label: "Profile" },
            ].map((tab) => {
              const isActive = activeScreen === tab.screen;
              return (
                <button
                  key={tab.label}
                  onClick={() => changeScreen(tab.screen)}
                  className={`flex flex-col items-center justify-center transition cursor-pointer ${
                    tab.isSos
                      ? "h-12 w-12 bg-[#D46766] text-white rounded-full -translate-y-4 shadow-lg hover:scale-105 active:scale-95"
                      : isActive
                        ? "text-[#7B3F8C]"
                        : "hover:text-slate-600"
                  }`}
                >
                  <tab.icon className={tab.isSos ? "h-6 w-6" : "h-5 w-5"} />
                  {!tab.isSos && <span className="text-[9px] font-bold mt-0.5">{tab.label}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
