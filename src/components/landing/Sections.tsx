import { motion } from "motion/react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  Users,
  ShieldCheck,
  BellRing,
  Building2,
  Route,
  Siren,
  Radar,
  MapPin,
  FileText,
  UserCircle2,
  Cpu,
  LifeBuoy,
  CheckCircle2,
  ArrowRight,
  Star,
  Quote,
  Apple,
  PlayCircle,
  Phone,
  Navigation,
  UsersRound,
  BadgeCheck,
  Mail,
  Instagram,
  Twitter,
  Facebook,
  Youtube,
  MessageCircle,
  WifiOff,
  Mic,
  Shield,
  Heart,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCounter } from "@/hooks/use-counter";
import { subscribeNewsletterFn } from "@/lib/newsletter.server";
import phoneImg from "@/assets/phone-mockup.png";
import logoImg from "@/assets/logo.png";
import aboutImg from "@/assets/about-illustration.png";
import aboutVisual from "@/assets/about-visual.png";
import a1 from "@/assets/avatar-1.jpg";
import a2 from "@/assets/avatar-2.jpg";
import a3 from "@/assets/avatar-3.jpg";

/* ---------------- Stats strip ---------------- */
const STATS = [
  {
    icon: Users,
    value: "10K+",
    label: "Women Protected",
    bg: "bg-[#E4CFF0]",
    fg: "text-primary-deep",
  },
  {
    icon: ShieldCheck,
    value: "25K+",
    label: "Safe Journeys",
    bg: "bg-[#F5C4BC]",
    fg: "text-secondary",
  },
  { icon: BellRing, value: "15K+", label: "Alerts Sent", bg: "bg-[#F5A9A0]", fg: "text-white" },
  {
    icon: Building2,
    value: "500+",
    label: "Communities",
    bg: "bg-[#E4CFF0]",
    fg: "text-primary-deep",
  },
];

export function Stats() {
  return (
    <section className="relative z-10 mx-auto -mt-6 max-w-[1300px] px-6 lg:px-10">
      <div className="glass grid grid-cols-2 gap-6 rounded-3xl p-6 sm:p-8 md:grid-cols-4">
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="flex items-center gap-4"
          >
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${s.bg}`}
            >
              <s.icon className={`h-5 w-5 ${s.fg}`} />
            </div>
            <div>
              <div className="font-display text-3xl leading-none text-primary-deep">{s.value}</div>
              <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Features ---------------- */
function FeatureChapter({
  index,
  badge,
  title,
  desc,
  bgColor,
  children,
  alignLeft,
}: {
  index: string;
  badge: string;
  title: string;
  desc: string;
  bgColor: string;
  children: React.ReactNode;
  alignLeft: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className={`rounded-[32px] p-8 lg:p-14 border border-white/60 shadow-xl overflow-hidden bg-gradient-to-br ${bgColor}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        {/* Text details column */}
        <div className={`space-y-6 text-left ${alignLeft ? "lg:order-2" : "lg:order-1"}`}>
          <div className="flex items-center gap-3">
            <span className="font-display text-4xl lg:text-5xl font-extrabold text-[#6D2E5B]/25">
              {index}
            </span>
            <span className="text-xs uppercase font-extrabold tracking-widest text-[#6D2E5B] bg-white/80 px-3.5 py-1 rounded-full border border-white/45 shadow-sm">
              {badge}
            </span>
          </div>

          <h3 className="font-serif text-3xl lg:text-4xl font-bold text-primary-deep leading-tight">
            {title}
          </h3>

          <p className="text-sm lg:text-base leading-relaxed text-muted-foreground font-medium">
            {desc}
          </p>
        </div>

        {/* Custom animated illustration column */}
        <div className={`w-full ${alignLeft ? "lg:order-1" : "lg:order-2"}`}>{children}</div>
      </div>
    </motion.div>
  );
}

/* Custom Interactive SVG Animations for Features */

function AISafeRouteIllustration() {
  return (
    <div className="relative w-full aspect-[4/3] bg-white/50 backdrop-blur-sm rounded-2xl border border-white/80 overflow-hidden shadow-inner flex items-center justify-center p-6">
      <svg className="w-full h-full" viewBox="0 0 400 300" fill="none">
        <path d="M 0 50 L 400 50" stroke="#EBE4EC" strokeWidth="2" />
        <path d="M 0 150 L 400 150" stroke="#EBE4EC" strokeWidth="2" />
        <path d="M 0 250 L 400 250" stroke="#EBE4EC" strokeWidth="2" />
        <path d="M 100 0 L 100 300" stroke="#EBE4EC" strokeWidth="2" />
        <path d="M 250 0 L 250 300" stroke="#EBE4EC" strokeWidth="2" />

        <path
          d="M 0 50 L 100 50"
          stroke="#EF4444"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.35"
          className="blur-[1px]"
        />

        <motion.path
          d="M 100 250 L 100 150 L 250 150 L 250 50"
          stroke="#6D2E5B"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 2, ease: "easeInOut" }}
        />
        <motion.path
          d="M 100 250 L 100 150 L 250 150 L 250 50"
          stroke="#D9A4C8"
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.2"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 2, ease: "easeInOut" }}
        />

        <motion.circle
          cx="100"
          cy="250"
          r="8"
          fill="#22C55E"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        />
        <motion.circle
          cx="250"
          cy="50"
          r="8"
          fill="#EF4444"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1.8 }}
        />

        <motion.g
          initial={{ opacity: 0, scale: 0.5, y: -10 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 2.2, duration: 0.5 }}
        >
          <circle cx="250" cy="50" r="24" fill="#6D2E5B" opacity="0.15" />
          <path
            d="M 246 45 L 250 43 L 254 45 L 254 50 C 254 54 250 57 250 57 C 250 57 246 54 246 50 Z"
            fill="#6D2E5B"
            stroke="white"
            strokeWidth="1.5"
          />
        </motion.g>
      </svg>

      <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-[#6D2E5B]/15 shadow-sm text-left">
        <div className="text-[10px] uppercase font-extrabold tracking-widest text-[#6D2E5B]">
          Optimal Safest Route
        </div>
        <div className="text-xs font-bold text-slate-800 mt-0.5">
          85% Safety Score · Crowd Monitored
        </div>
      </div>
    </div>
  );
}

function JourneyGuardianIllustration() {
  return (
    <div className="relative w-full aspect-[4/3] bg-white/50 backdrop-blur-sm rounded-2xl border border-white/80 overflow-hidden shadow-inner flex items-center justify-center p-6">
      <svg className="w-full h-full" viewBox="0 0 400 300" fill="none">
        <path d="M 50 0 L 50 300" stroke="#F0EAEF" strokeWidth="1.5" />
        <path d="M 150 0 L 150 300" stroke="#F0EAEF" strokeWidth="1.5" />
        <path d="M 250 0 L 250 300" stroke="#F0EAEF" strokeWidth="1.5" />
        <path d="M 350 0 L 350 300" stroke="#F0EAEF" strokeWidth="1.5" />

        <path
          d="M 50 150 Q 200 80, 350 150"
          stroke="#E2D9E2"
          strokeWidth="4"
          strokeLinecap="round"
        />

        <motion.path
          d="M 50 150 Q 200 80, 350 150"
          stroke="#6D2E5B"
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 0.65 }}
          viewport={{ once: true }}
          transition={{ duration: 3, ease: "easeOut" }}
        />

        <motion.g
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
        >
          <motion.circle
            cx="245"
            cy="105"
            r="16"
            fill="#6D2E5B"
            opacity="0.15"
            animate={{ scale: [1, 1.6, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          />
          <circle cx="245" cy="105" r="6" fill="#6D2E5B" stroke="white" strokeWidth="2" />
        </motion.g>

        <circle cx="50" cy="150" r="10" fill="#E4CFF0" />
        <circle cx="350" cy="150" r="10" fill="#F5C4BC" />
      </svg>

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 15 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 1.5, duration: 0.6 }}
        className="absolute top-4 right-4 bg-white/95 backdrop-blur px-4 py-3 rounded-2xl border border-secondary/20 shadow-md text-left max-w-[180px]"
      >
        <div className="flex items-center gap-2 text-xs font-bold text-primary-deep">
          <span className="h-2 w-2 rounded-full bg-secondary animate-pulse" />
          Safety Check-in
        </div>
        <p className="text-[10px] text-muted-foreground mt-1 leading-snug">
          Are you on track? Deviation detected.
        </p>
        <div className="mt-2.5 flex gap-1.5">
          <button
            onClick={() => toast.success("Safety check-in confirmed: Status OK!")}
            className="bg-secondary/15 text-secondary text-[9px] font-bold px-2.5 py-1 rounded-lg hover:bg-secondary/25 transition cursor-pointer"
          >
            Yes, I'm OK
          </button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 2.2, duration: 0.5 }}
        className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-white/50 shadow-sm flex items-center gap-2.5"
      >
        <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
        <span className="text-[10px] font-extrabold text-[#5A365F] uppercase tracking-wide">
          Contacts Connected
        </span>
      </motion.div>
    </div>
  );
}

function SilentSOSIllustration() {
  return (
    <div className="relative w-full aspect-[4/3] bg-white/50 backdrop-blur-sm rounded-2xl border border-white/80 overflow-hidden shadow-inner flex items-center justify-center p-6">
      <div className="relative w-44 h-72 rounded-[36px] bg-slate-900 p-3 shadow-2xl border-4 border-slate-800 flex flex-col justify-between overflow-hidden">
        <div className="w-16 h-3.5 bg-black rounded-full mx-auto" />

        <div className="flex-1 w-full flex flex-col items-center justify-center relative mt-3 space-y-4">
          <div className="relative flex items-center justify-center">
            <motion.div
              animate={{ scale: [1, 2.2, 1], opacity: [0.6, 0, 0.6] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeOut" }}
              className="absolute h-16 w-16 rounded-full bg-red-500"
            />
            <motion.div
              animate={{ scale: [1, 1.6, 1], opacity: [0.4, 0, 0.4] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeOut", delay: 0.5 }}
              className="absolute h-16 w-16 rounded-full bg-red-400"
            />
            <div className="h-14 w-14 rounded-full bg-red-600 flex items-center justify-center text-white font-bold text-xs relative z-10 shadow-lg select-none">
              SOS
            </div>
          </div>

          <div className="text-center space-y-1 relative z-10">
            <div className="text-[10px] font-extrabold text-white uppercase tracking-wider">
              Silent Mode
            </div>
            <div className="text-[9px] text-red-400 font-bold animate-pulse">
              Alerting Contacts...
            </div>
          </div>
        </div>

        <div className="w-12 h-1 bg-white/30 rounded-full mx-auto" />
      </div>

      <motion.div
        initial={{ opacity: 0, x: 20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 1, duration: 0.5 }}
        className="absolute top-12 right-6 bg-white/95 border border-red-100 rounded-2xl p-3 shadow-md max-w-[160px] text-left"
      >
        <div className="text-[9px] uppercase font-extrabold text-red-500 flex items-center gap-1.5">
          <Siren className="h-3 w-3" />
          Location Transmitted
        </div>
        <p className="text-[9px] text-slate-700 mt-1 font-semibold leading-relaxed">
          "Help, I need assistance. My current location is..."
        </p>
      </motion.div>
    </div>
  );
}

function RideVerificationIllustration() {
  return (
    <div className="relative w-full aspect-[4/3] bg-white/50 backdrop-blur-sm rounded-2xl border border-white/80 overflow-hidden shadow-inner flex items-center justify-center p-6">
      <svg className="w-full h-full" viewBox="0 0 400 300" fill="none">
        <rect
          x="100"
          y="80"
          width="200"
          height="100"
          rx="16"
          fill="#F0EAEF"
          stroke="#D9A4C8"
          strokeWidth="2"
        />
        <rect
          x="120"
          y="50"
          width="160"
          height="40"
          rx="12"
          fill="#FAF5FA"
          stroke="#D9A4C8"
          strokeWidth="2"
        />

        <rect
          x="160"
          y="140"
          width="80"
          height="24"
          rx="4"
          fill="white"
          stroke="#6D2E5B"
          strokeWidth="2"
        />
        <text
          x="200"
          y="156"
          fill="#6D2E5B"
          fontSize="11"
          fontWeight="extrabold"
          textAnchor="middle"
          letterSpacing="1"
        >
          WB02C4567
        </text>

        <motion.line
          x1="80"
          y1="130"
          x2="320"
          y2="130"
          stroke="#EF4444"
          strokeWidth="2.5"
          animate={{ y: [0, 44, 0] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
        />

        <motion.rect
          x="150"
          y="135"
          width="100"
          height="34"
          rx="6"
          stroke="#EF4444"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        />

        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1.8, type: "spring", stiffness: 100 }}
        >
          <circle cx="200" cy="90" r="32" fill="#22C55E" />
          <path
            d="M 188 90 L 196 98 L 212 82"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.g>
      </svg>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 2.2, duration: 0.5 }}
        className="absolute bottom-4 left-4 right-4 bg-white/95 border border-green-200 rounded-xl p-3 shadow-md flex items-center justify-between text-left"
      >
        <div>
          <div className="text-[10px] uppercase font-extrabold text-green-600">
            Plate Matches Database
          </div>
          <div className="text-xs font-bold text-slate-800 mt-0.5">
            Verified Driver · Trust Score: 98%
          </div>
        </div>
        <div className="h-6 w-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center font-extrabold text-xs">
          ✓
        </div>
      </motion.div>
    </div>
  );
}

function OfflineEmergencyIllustration() {
  return (
    <div className="relative w-full aspect-[4/3] bg-white/50 backdrop-blur-sm rounded-2xl border border-white/80 overflow-hidden shadow-inner flex items-center justify-center p-6">
      <svg className="w-full h-full" viewBox="0 0 400 300" fill="none">
        <g stroke="#EF4444" strokeWidth="4" strokeLinecap="round" opacity="0.3">
          <line x1="50" y1="90" x2="50" y2="75" />
          <line x1="60" y1="90" x2="60" y2="60" />
          <line x1="70" y1="90" x2="70" y2="45" stroke="#E2D9E2" />
          <line x1="80" y1="90" x2="80" y2="30" stroke="#E2D9E2" />
        </g>
        <path d="M 45 40 L 85 80" stroke="#EF4444" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M 85 40 L 45 80" stroke="#EF4444" strokeWidth="4.5" strokeLinecap="round" />

        <text
          x="65"
          y="105"
          fill="#EF4444"
          fontSize="10"
          fontWeight="extrabold"
          textAnchor="middle"
          letterSpacing="1"
        >
          NO NETWORK
        </text>

        <motion.g
          initial={{ x: -20, y: 30, opacity: 0 }}
          whileInView={{ x: 120, y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 2.2, ease: "easeInOut" }}
        >
          <rect
            x="120"
            y="100"
            width="50"
            height="34"
            rx="4"
            fill="#6D2E5B"
            stroke="white"
            strokeWidth="1.5"
          />
          <path d="M 120 100 L 145 118 L 170 100" stroke="white" strokeWidth="1.5" />

          <motion.circle
            cx="145"
            cy="117"
            r="20"
            stroke="#6D2E5B"
            strokeWidth="1.5"
            opacity="0.5"
            animate={{ scale: [1, 1.8, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          />
        </motion.g>

        <g stroke="#6D2E5B" strokeWidth="2" strokeLinecap="round">
          <circle cx="310" cy="117" r="14" fill="#E4CFF0" stroke="#6D2E5B" />
          <path d="M 296 117 L 324 117" />
          <path d="M 310 103 L 310 131" />
        </g>
        <text
          x="310"
          y="146"
          fill="#6D2E5B"
          fontSize="10"
          fontWeight="extrabold"
          textAnchor="middle"
        >
          SATELLITE SOS
        </text>
      </svg>

      <div className="absolute bottom-4 left-4 right-4 bg-white/95 border border-[#6D2E5B]/15 rounded-xl p-3 shadow-md text-left">
        <div className="text-[10px] uppercase font-extrabold text-[#6D2E5B]">
          Offline Mode Active
        </div>
        <div className="text-xs font-bold text-slate-800 mt-0.5">
          Alert Transmitting via SMS / Satellite
        </div>
      </div>
    </div>
  );
}

function SafeZoneFinderIllustration() {
  return (
    <div className="relative w-full aspect-[4/3] bg-white/50 backdrop-blur-sm rounded-2xl border border-white/80 overflow-hidden shadow-inner flex items-center justify-center p-6">
      <svg className="w-full h-full" viewBox="0 0 400 300" fill="none">
        <rect width="100%" height="100%" fill="#FAF7F5" />
        <path d="M 0 80 Q 200 60, 400 80" stroke="#E6E0DD" strokeWidth="6" />
        <path d="M 0 200 Q 200 220, 400 200" stroke="#E6E0DD" strokeWidth="6" />
        <path d="M 120 0 L 120 300" stroke="#E6E0DD" strokeWidth="6" />
        <path d="M 280 0 L 280 300" stroke="#E6E0DD" strokeWidth="6" />

        <circle cx="200" cy="140" r="45" fill="#22C55E" opacity="0.08" />
        <circle
          cx="200"
          cy="140"
          r="60"
          stroke="#22C55E"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          opacity="0.3"
        />

        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, type: "spring" }}
        >
          <circle cx="120" cy="80" r="16" fill="#3B82F6" opacity="0.2" />
          <circle cx="120" cy="80" r="6" fill="#3B82F6" stroke="white" strokeWidth="1.5" />
          <text x="120" y="60" fill="#3B82F6" fontSize="9" fontWeight="bold" textAnchor="middle">
            Police
          </text>
        </motion.g>

        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.7, type: "spring" }}
        >
          <circle cx="280" cy="200" r="16" fill="#22C55E" opacity="0.2" />
          <circle cx="280" cy="200" r="6" fill="#22C55E" stroke="white" strokeWidth="1.5" />
          <text x="280" y="180" fill="#22C55E" fontSize="9" fontWeight="bold" textAnchor="middle">
            Safe Haven
          </text>
        </motion.g>

        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1.1, type: "spring" }}
        >
          <circle cx="200" cy="140" r="20" fill="#EF4444" opacity="0.2" />
          <circle cx="200" cy="140" r="6" fill="#EF4444" stroke="white" strokeWidth="1.5" />
          <text x="200" y="115" fill="#EF4444" fontSize="9" fontWeight="bold" textAnchor="middle">
            Hospital
          </text>
        </motion.g>
      </svg>

      <div className="absolute bottom-4 left-4 right-4 bg-white/95 border border-[#6D2E5B]/15 rounded-xl p-3 shadow-md text-left">
        <div className="text-[10px] uppercase font-extrabold text-[#6D2E5B]">
          Closest Safe Haven
        </div>
        <div className="text-xs font-bold text-slate-800 mt-0.5">
          "Grace Women's Shelter" · 250m Away
        </div>
      </div>
    </div>
  );
}

function AIIncidentReportingIllustration() {
  return (
    <div className="relative w-full aspect-[4/3] bg-white/50 backdrop-blur-sm rounded-2xl border border-white/80 overflow-hidden shadow-inner flex items-center justify-center p-6">
      <svg className="w-full h-full" viewBox="0 0 400 300" fill="none">
        <rect
          x="120"
          y="60"
          width="160"
          height="150"
          rx="14"
          fill="white"
          stroke="#E2D9E2"
          strokeWidth="2"
        />

        <rect x="140" y="80" width="120" height="50" rx="6" fill="#FBF3ED" />
        <circle cx="200" cy="105" r="10" fill="#D9A4C8" opacity="0.4" />

        <motion.line
          x1="140"
          y1="145"
          x2="260"
          y2="145"
          stroke="#E2D9E2"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <motion.line
          x1="140"
          y1="145"
          x2="260"
          y2="145"
          stroke="#6D2E5B"
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 2.2, ease: "easeInOut" }}
        />

        <text x="200" y="172" fill="#6D2E5B" fontSize="10" fontWeight="bold" textAnchor="middle">
          Uploading Incident Log...
        </text>

        <motion.g
          initial={{ scale: 0.5, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 2.4, type: "spring" }}
        >
          <rect x="150" y="185" width="100" height="20" rx="10" fill="#22C55E" />
          <text
            x="200"
            y="198"
            fill="white"
            fontSize="9"
            fontWeight="extrabold"
            textAnchor="middle"
          >
            AI ANALYZED & REPORTED
          </text>
        </motion.g>
      </svg>
    </div>
  );
}

function VoiceAssistantIllustration() {
  return (
    <div className="relative w-full aspect-[4/3] bg-white/50 backdrop-blur-sm rounded-2xl border border-white/80 overflow-hidden shadow-inner flex items-center justify-center p-6">
      <div className="flex items-center gap-1.5">
        {[20, 45, 70, 35, 90, 50, 85, 30, 65, 20].map((height, idx) => (
          <motion.div
            key={idx}
            animate={{
              height: [20, height, 20],
            }}
            transition={{
              repeat: Infinity,
              duration: 1.2 + idx * 0.1,
              ease: "easeInOut",
            }}
            className="w-1.5 rounded-full bg-gradient-to-t from-[#6D2E5B] to-[#C97A72]"
            style={{ height: 20 }}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 1, duration: 0.5 }}
        className="absolute top-8 bg-white/95 border border-[#6D2E5B]/15 px-4 py-2.5 rounded-2xl shadow-md text-left"
      >
        <span className="text-[10px] uppercase font-extrabold text-secondary tracking-wider block">
          Voice Trigger Received
        </span>
        <span className="text-xs font-bold text-slate-800 mt-0.5">"SHEI, trigger SOS now!"</span>
      </motion.div>
    </div>
  );
}

function CommunitySafetyIllustration() {
  return (
    <div className="relative w-full aspect-[4/3] bg-white/50 backdrop-blur-sm rounded-2xl border border-white/80 overflow-hidden shadow-inner flex items-center justify-center p-6">
      <svg className="w-full h-full" viewBox="0 0 400 300" fill="none">
        <rect width="100%" height="100%" fill="#FAF7F5" />

        <line x1="80" y1="120" x2="200" y2="80" stroke="#E6E0DD" strokeWidth="2" />
        <line x1="200" y1="80" x2="300" y2="160" stroke="#E6E0DD" strokeWidth="2" />
        <line x1="80" y1="120" x2="150" y2="220" stroke="#E6E0DD" strokeWidth="2" />
        <line x1="150" y1="220" x2="300" y2="160" stroke="#E6E0DD" strokeWidth="2" />

        <motion.circle
          cx="200"
          cy="80"
          r="40"
          fill="#EF4444"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 0.15 }}
          viewport={{ once: true }}
          transition={{ delay: 1.2, duration: 1 }}
        />
        <motion.circle
          cx="150"
          cy="220"
          r="50"
          fill="#F5A9A0"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 0.2 }}
          viewport={{ once: true }}
          transition={{ delay: 0.8, duration: 1 }}
        />

        <motion.g
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          <circle cx="80" cy="120" r="8" fill="#6D2E5B" stroke="white" strokeWidth="2" />
          <circle
            cx="80"
            cy="120"
            r="16"
            stroke="#6D2E5B"
            strokeWidth="1"
            opacity="0.3"
            className="animate-ping"
          />
        </motion.g>

        <motion.g
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
        >
          <circle cx="200" cy="80" r="8" fill="#6D2E5B" stroke="white" strokeWidth="2" />
        </motion.g>

        <motion.g
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.8 }}
        >
          <circle cx="300" cy="160" r="8" fill="#6D2E5B" stroke="white" strokeWidth="2" />
        </motion.g>

        <motion.g
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1.1 }}
        >
          <circle cx="150" cy="220" r="8" fill="#6D2E5B" stroke="white" strokeWidth="2" />
        </motion.g>
      </svg>

      <div className="absolute bottom-4 left-4 right-4 bg-white/95 border border-[#6D2E5B]/15 rounded-xl p-3 shadow-md text-left">
        <div className="text-[10px] uppercase font-extrabold text-[#6D2E5B]">
          Community Feed Live
        </div>
        <div className="text-xs font-bold text-slate-800 mt-0.5">
          3 Local Incident Reports Logged Nearby
        </div>
      </div>
    </div>
  );
}

export function Features() {
  return (
    <section
      id="features"
      className="mx-auto max-w-[1300px] px-6 pt-16 pb-24 lg:px-10 lg:pt-24 lg:pb-32 bg-[#FBF3ED]"
    >
      {/* Section Header */}
      <div className="mx-auto max-w-3xl text-center mb-20 lg:mb-32">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent/30 px-4 py-1.5 text-xs font-bold tracking-widest text-[#6D2E5B] ring-1 ring-white/60 shadow-sm uppercase">
          FEATURES
        </div>
        <h2 className="mt-4 font-display text-[42px] leading-[1.08] text-[#6D2E5B] lg:text-[54px] font-bold">
          Intelligent Features.
          <br />
          <span className="text-gradient">Designed Around Your Safety.</span>
        </h2>
        <p className="mt-6 text-[15px] leading-relaxed text-slate-700 max-w-2xl mx-auto font-medium">
          SHEield AI combines Artificial Intelligence, intelligent guidance, and human-centered
          design to create a smarter and safer journey experience. Every feature has been
          thoughtfully designed to provide confidence before, during, and after every journey.
        </p>
      </div>

      {/* alternating chapters grid */}
      <div className="space-y-20 lg:space-y-28">
        {/* Feature 1 */}
        <FeatureChapter
          index="01"
          badge="AI Safe Route Planner"
          title="Optimal Safest Paths"
          desc="Instead of simply recommending the shortest route, SHEield AI intelligently evaluates multiple factors such as crime history, street lighting, crowd density, and environmental conditions to recommend the safest possible path."
          bgColor="from-[#E4CFF0]/25 to-[#FFF9F6]"
          alignLeft={false}
        >
          <AISafeRouteIllustration />
        </FeatureChapter>

        {/* Feature 2 */}
        <FeatureChapter
          index="02"
          badge="Journey Guardian"
          title="Real-Time Guard Tracking"
          desc="Journey Guardian continuously monitors the user's trip in real time. It detects unusual route deviations, unexpected stops, and delayed arrivals while intelligently performing safety check-ins whenever necessary."
          bgColor="from-white/40 to-[#FFF9F6]"
          alignLeft={true}
        >
          <JourneyGuardianIllustration />
        </FeatureChapter>

        {/* Feature 3 */}
        <FeatureChapter
          index="03"
          badge="Silent SOS System"
          title="Discreet Trigger Activation"
          desc="In emergency situations where speaking may not be possible, Silent SOS enables discreet emergency activation using hidden gestures, power button shortcuts, smartwatch integration, or predefined voice triggers."
          bgColor="from-[#F5C4BC]/15 to-[#FFF9F6]"
          alignLeft={false}
        >
          <SilentSOSIllustration />
        </FeatureChapter>

        {/* Feature 4 */}
        <FeatureChapter
          index="04"
          badge="Ride Verification"
          title="Secure OCR Plate Scan"
          desc="Before entering a vehicle, SHEield AI verifies number plates using OCR technology and confirms ride details, helping users ensure they are boarding the correct vehicle."
          bgColor="from-white/40 to-[#FFF9F6]"
          alignLeft={true}
        >
          <RideVerificationIllustration />
        </FeatureChapter>

        {/* Feature 5 */}
        <FeatureChapter
          index="05"
          badge="Offline Emergency Mode"
          title="Offline SMS Safe Alerts"
          desc="Even without internet connectivity, SHEield AI remains prepared by enabling SMS-based emergency alerts, offline navigation, cached evidence storage, and local safety resources."
          bgColor="from-[#F5A9A0]/15 to-[#FFF9F6]"
          alignLeft={false}
        >
          <OfflineEmergencyIllustration />
        </FeatureChapter>

        {/* Feature 6 */}
        <FeatureChapter
          index="06"
          badge="Safe Zone Finder"
          title="Emergency Help Hubs"
          desc="Instantly discover verified safe locations nearby, including emergency services and trusted public facilities, allowing users to quickly navigate to help whenever needed."
          bgColor="from-white/40 to-[#FFF9F6]"
          alignLeft={true}
        >
          <SafeZoneFinderIllustration />
        </FeatureChapter>

        {/* Feature 7 */}
        <FeatureChapter
          index="07"
          badge="AI Incident Reporting"
          title="Timestamped Media Report"
          desc="Users can securely report incidents by attaching photos, videos, audio recordings, GPS locations, and timestamps, helping build more informed and safer communities."
          bgColor="from-[#E4CFF0]/15 to-[#FFF9F6]"
          alignLeft={false}
        >
          <AIIncidentReportingIllustration />
        </FeatureChapter>

        {/* Feature 8 */}
        <FeatureChapter
          index="08"
          badge="Voice Emergency Assistant"
          title="Hands-free Voice Trigger"
          desc="The Voice Emergency Assistant enables completely hands-free interaction through multilingual voice commands, ensuring users can quickly request help even when they cannot access their phone manually."
          bgColor="from-white/40 to-[#FFF9F6]"
          alignLeft={true}
        >
          <VoiceAssistantIllustration />
        </FeatureChapter>

        {/* Feature 9 */}
        <FeatureChapter
          index="09"
          badge="Community Safety Network"
          title="Local Incident Advisory"
          desc="Community-generated reports help identify potentially unsafe locations, enabling SHEield AI to improve route recommendations while fostering collective awareness and safer neighbourhoods."
          bgColor="from-[#E4CFF0]/20 to-[#FFF9F6]"
          alignLeft={false}
        >
          <CommunitySafetyIllustration />
        </FeatureChapter>
      </div>
    </section>
  );
}

/* ---------------- How it works ---------------- */
const STEPS = [
  {
    n: "01",
    icon: UserCircle2,
    title: "Create Your Profile",
    desc: "Set up your trusted contacts, safe zones, and personal preferences.",
  },
  {
    n: "02",
    icon: Cpu,
    title: "Activate AI Protection",
    desc: "SHEield AI learns your routines and monitors risk in real-time.",
  },
  {
    n: "03",
    icon: LifeBuoy,
    title: "Emergency Assistance",
    desc: "One tap sends live location and alerts to your contacts and police.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-[1300px] px-6 py-24 lg:px-10">
      <SectionHeading
        eyebrow="How It Works"
        title={
          <>
            Your Safety in <span className="text-gradient">3 Simple Steps</span>
          </>
        }
      />
      <div className="relative mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
        {/* dotted curve */}
        <svg
          className="pointer-events-none absolute inset-x-0 top-16 hidden h-24 w-full md:block"
          viewBox="0 0 1200 100"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M 200 50 Q 400 -30, 600 50 T 1000 50"
            stroke="#D9A4C8"
            strokeWidth="2"
            strokeDasharray="6 8"
            fill="none"
          />
        </svg>
        {STEPS.map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.12 }}
            className="glass relative rounded-3xl p-8 text-center"
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F5C4BC] to-[#D9A4C8] text-white shadow-[0_15px_30px_-10px_rgba(201,122,114,0.5)]">
              <s.icon className="h-7 w-7" />
            </div>
            <div className="font-display text-sm text-secondary">{s.n}</div>
            <h3 className="mt-1 font-serif text-2xl font-semibold text-primary-deep">{s.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- AI Intelligence ---------------- */
const CHECKS = [
  "Risk Prediction — proactive analysis of your surroundings",
  "Threat Detection — machine learning trained on safety data",
  "Safe Route Planning — AI selects the safest path in real-time",
  "Behavior Monitoring — recognizes anomalies in your journey",
  "Real-time Alerts — instant notifications for you and contacts",
];

export function AIIntelligence() {
  return (
    <section id="intelligence" className="mx-auto max-w-[1300px] px-6 py-24 lg:px-10">
      <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-accent/40 px-4 py-2 text-sm font-medium text-primary-deep ring-1 ring-white/60">
            <Cpu className="h-4 w-4" /> Safety Intelligence
          </div>
          <h2 className="mt-5 font-display text-[44px] leading-[1.05] text-foreground lg:text-[56px]">
            Powered by Advanced AI
            <br />
            for <span className="text-gradient">Real-Time Protection</span>
          </h2>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">
            A network of intelligent models works quietly in the background to keep you a step ahead
            — always aware, never intrusive.
          </p>
          <ul className="mt-8 space-y-4">
            {CHECKS.map((c, i) => (
              <motion.li
                key={c}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="flex items-start gap-3"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="text-[15px] text-foreground/80">{c}</span>
              </motion.li>
            ))}
          </ul>
          <Link
            to="/features"
            className="group mt-9 inline-flex items-center gap-3 rounded-full bg-primary-deep px-7 py-4 text-[16px] font-medium text-white shadow-[0_20px_40px_-12px_rgba(92,33,74,0.55)] transition hover:bg-primary-hover"
          >
            Explore AI Features
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative flex justify-center"
        >
          <div className="absolute inset-0 -z-10 mx-auto my-auto h-[420px] w-[420px] rounded-full bg-gradient-to-br from-[#F8D7E5] to-[#EBD8F5] opacity-70 blur-3xl" />
          <motion.img
            animate={{ y: [0, -14, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            src={phoneImg}
            alt="SHEield AI safety app dashboard"
            className="relative max-h-[620px] w-auto drop-shadow-[0_40px_60px_rgba(111,44,90,0.25)]"
            loading="lazy"
          />
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------- Testimonials ---------------- */
const TESTIMONIALS = [
  {
    avatar: a1,
    name: "Aanya Sharma",
    role: "Software Engineer",
    quote:
      "I feel safer walking home late. The silent SOS gave me real peace of mind — my family gets alerted the moment I need help.",
  },
  {
    avatar: a2,
    name: "Amara Okafor",
    role: "University Student",
    quote:
      "The AI Safe Route is a game-changer. It rerouted me around an incident I didn't even know about. Genuinely brilliant.",
  },
  {
    avatar: a3,
    name: "Mei Tanaka",
    role: "Journalist",
    quote:
      "SHEield AI feels designed for women, by women. Elegant, quiet, and always looking out for me on late-night assignments.",
  },
];

export function Testimonials() {
  return (
    <section id="about" className="mx-auto max-w-[1300px] px-6 py-24 lg:px-10">
      <SectionHeading
        eyebrow="Testimonials"
        title={
          <>
            Trusted by <span className="text-gradient">Thousands of Women</span>
          </>
        }
      />
      <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
        {TESTIMONIALS.map((t, i) => (
          <motion.div
            key={t.name}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            whileHover={{ y: -6 }}
            className="glass rounded-3xl p-7 transition"
          >
            <Quote className="h-8 w-8 text-accent" />
            <div className="mt-3 flex gap-0.5">
              {Array.from({ length: 5 }).map((_, k) => (
                <Star key={k} className="h-4 w-4 fill-secondary text-secondary" />
              ))}
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-foreground/80">"{t.quote}"</p>
            <div className="mt-6 flex items-center gap-3">
              <img
                src={t.avatar}
                alt={t.name}
                className="h-12 w-12 rounded-full object-cover"
                loading="lazy"
              />
              <div>
                <div className="text-sm font-semibold text-primary-deep">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.role}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Newsletter ---------------- */
export function Newsletter() {
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState<{
    message: string;
    status: "pending" | "subscribed";
    emailSent: boolean;
    devConfirmationUrl?: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidationError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setValidationError("Please enter your email address.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmedEmail)) {
      setValidationError("Please provide a valid email address (e.g. name@example.com).");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await subscribeNewsletterFn({
        data: {
          email: trimmedEmail,
          source: "homepage",
          honeypot,
        },
      });

      if (res && res.success) {
        setSubmissionSuccess({
          message: res.message,
          status: res.status,
          emailSent: res.emailSent,
          devConfirmationUrl: res.devConfirmationUrl,
        });
        toast.success(res.message);
        setEmail("");
      } else {
        throw new Error(res?.message || "Could not complete your subscription request.");
      }
    } catch (err: any) {
      const errorMsg =
        err?.message ||
        "Could not save your subscription right now due to a network or server error. Please try again.";
      setValidationError(errorMsg);
      toast.error(errorMsg);
      // NOTE: We do NOT clear `email` on failure so the user's input is preserved.
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      className="mx-auto max-w-[1300px] px-6 py-16 lg:px-10"
      aria-labelledby="newsletter-heading"
    >
      <div
        className="relative overflow-hidden rounded-[32px] p-10 sm:p-14"
        style={{ background: "linear-gradient(135deg, #5C214A 0%, #6F2C5A 50%, #7B3763 100%)" }}
      >
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#D9A4C8] opacity-25 blur-3xl pointer-events-none" />
        <div className="relative grid items-center gap-8 lg:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-white ring-1 ring-white/20">
              <Mail className="h-3.5 w-3.5" /> Newsletter
            </div>
            <h3
              id="newsletter-heading"
              className="mt-4 font-display text-[36px] leading-tight text-white lg:text-[46px]"
            >
              Stay Updated,
              <br />
              Stay Safe.
            </h3>
            <p className="mt-3 max-w-md text-white/70">
              Monthly safety tips, product updates, and stories from the SHEield community.
            </p>
          </div>

          <div>
            {submissionSuccess ? (
              <div
                role="status"
                aria-live="polite"
                className="rounded-2xl border border-white/20 bg-white/10 p-6 text-white backdrop-blur"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-emerald-300 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-white text-lg">Subscription Requested</h4>
                    <p className="mt-1 text-sm text-white/85 leading-relaxed">
                      {submissionSuccess.message}
                    </p>
                    {submissionSuccess.devConfirmationUrl && (
                      <p className="mt-3 text-xs text-white/75 bg-white/10 p-2.5 rounded-lg border border-white/10">
                        <span className="font-semibold text-white">Dev verification link:</span>{" "}
                        <a
                          href={submissionSuccess.devConfirmationUrl}
                          className="underline hover:text-white"
                        >
                          Confirm email now
                        </a>
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => setSubmissionSuccess(null)}
                      className="mt-4 text-xs font-medium text-white/80 underline underline-offset-4 hover:text-white cursor-pointer"
                    >
                      Subscribe another email address
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="flex flex-col gap-3 sm:flex-row"
                  aria-label="Newsletter Subscription Form"
                >
                  <input
                    type="text"
                    name="hp_newsletter"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden pointer-events-none absolute -left-[9999px]"
                    aria-hidden="true"
                  />
                  <div className="flex-1">
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      disabled={isSubmitting}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (validationError) setValidationError(null);
                      }}
                      placeholder="your@email.com"
                      aria-label="Email address for safety newsletter"
                      aria-invalid={Boolean(validationError)}
                      aria-describedby={validationError ? "newsletter-email-error" : undefined}
                      className="w-full rounded-full border border-white/20 bg-white/10 px-6 py-4 text-white placeholder:text-white/50 backdrop-blur focus:border-white/40 focus:outline-none disabled:opacity-60"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-full bg-white px-7 py-4 font-medium text-primary-deep transition hover:bg-accent cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
                  >
                    {isSubmitting ? "Subscribing…" : "Subscribe"}
                  </button>
                </form>

                {validationError && (
                  <p
                    id="newsletter-email-error"
                    role="alert"
                    className="mt-2 text-xs font-medium text-rose-200"
                  >
                    {validationError}
                  </p>
                )}

                <p className="mt-3 text-xs text-white/70">
                  By subscribing, you agree to receive SHEield AI emails. Unsubscribe anytime. View
                  our{" "}
                  <Link to="/privacy" className="underline underline-offset-2 hover:text-white">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Footer ---------------- */
export function Footer() {
  return (
    <footer className="mx-auto max-w-[1400px] px-6 pb-10 pt-8 lg:px-10">
      <div className="grid gap-10 border-t border-primary/10 pt-12 md:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3">
            <img src={logoImg} alt="SHEield AI Logo" className="h-11 w-11 object-contain" />
            <div className="leading-tight">
              <div className="font-display text-xl text-primary-deep">
                SHEield <span className="text-secondary">AI</span>
              </div>
              <div className="text-[11px] text-muted-foreground">Your Safety, Our Priority</div>
            </div>
          </div>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
            An AI-powered safety companion built with care — helping women feel confident, informed,
            and protected wherever they go.
          </p>
          <div className="mt-5 flex gap-3">
            {[Instagram, Twitter, Facebook, Youtube].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="glass-soft flex h-10 w-10 items-center justify-center rounded-full text-primary-deep transition hover:bg-primary hover:text-white"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <FooterCol
          title="Product"
          items={[
            { label: "Features", to: "/features" },
            { label: "Safety Intelligence", to: "/safety-intelligence" },
            { label: "Safe Route", to: "/dashboard?tab=Safe Route" },
            { label: "Silent SOS", to: "/dashboard?tab=SOS Emergency" },
            { label: "Safe Zones", to: "/dashboard?tab=Safe Zones" },
          ]}
        />
        <FooterCol
          title="Company"
          items={[
            { label: "About Us", to: "/about" },
            { label: "How It Works", to: "/how-it-works" },
            { label: "Contact Us", to: "/contact" },
            { label: "Community", to: "/dashboard?tab=Community" },
          ]}
        />
        <FooterCol
          title="Resources"
          items={[
            { label: "Safety News", to: "/safety-news" },
            { label: "My Reports", to: "/dashboard?tab=My Reports" },
            { label: "Ride Verification", to: "/dashboard?tab=Ride Verification" },
            { label: "Journey Guardian", to: "/dashboard?tab=Journey Guardian" },
          ]}
        />
        <FooterCol
          title="Emergency"
          items={[
            { label: "India · 112", href: "tel:112" },
            { label: "Women Helpline · 1091", href: "tel:1091" },
            { label: "Police Emergency · 100", href: "tel:100" },
            { label: "Report Incident", to: "/dashboard?tab=My Reports" },
          ]}
        />
      </div>

      <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-primary/10 pt-6 text-xs text-muted-foreground sm:flex-row">
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link to="/about" className="hover:text-primary">
            About Project
          </Link>
          <Link to="/features" className="hover:text-primary">
            Platform Features
          </Link>
          <Link to="/how-it-works" className="hover:text-primary">
            How It Works
          </Link>
          <Link to="/safety-intelligence" className="hover:text-primary">
            Safety Intelligence
          </Link>
          <Link to="/contact" className="hover:text-primary">
            Contact & Support
          </Link>
        </div>
        <div className="flex items-center gap-1.5">
          © 2026 SHEield AI · Made with
          <Heart className="h-3.5 w-3.5 fill-[#F56B6B] text-[#F56B6B]" />
          for Women's Safety
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  items,
}: {
  title: string;
  items: Array<{ label: string; to?: string; href?: string } | string>;
}) {
  return (
    <div>
      <div className="font-serif text-sm font-semibold text-primary-deep">{title}</div>
      <ul className="mt-4 space-y-2.5">
        {items.map((item, idx) => {
          const isObj = typeof item === "object";
          const label = isObj ? item.label : item;
          const to = isObj ? item.to : undefined;
          const href = isObj ? item.href : undefined;

          return (
            <li key={idx}>
              {to ? (
                <Link
                  to={to}
                  className="text-sm text-muted-foreground transition hover:text-primary"
                >
                  {label}
                </Link>
              ) : href ? (
                <a
                  href={href}
                  className="text-sm text-muted-foreground transition hover:text-primary"
                >
                  {label}
                </a>
              ) : (
                <span className="text-sm text-muted-foreground">{label}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------------- shared ---------------- */
function SectionHeading({ eyebrow, title }: { eyebrow: string; title: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <div className="inline-flex items-center gap-2 rounded-full bg-accent/40 px-4 py-1.5 text-xs font-medium tracking-wide text-primary-deep ring-1 ring-white/60">
        {eyebrow}
      </div>
      <h2 className="mt-4 font-display text-[40px] leading-[1.05] text-foreground lg:text-[54px]">
        {title}
      </h2>
    </div>
  );
}

/* ---------------- About Us Section ---------------- */
export function AboutUs() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <section
      id="about"
      ref={containerRef}
      className="relative mx-auto max-w-[1300px] px-6 py-20 lg:px-10 lg:py-32 overflow-visible bg-[#FFF9F6]"
    >
      {/* 50% / 50% Editorial Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-start">
        {/* Left Column (50%): Visuals, Purpose, Objectives, Vision, Values, Quote */}
        <div className="space-y-16 lg:space-y-20">
          {/* Cinematic Project Visual */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className="relative overflow-hidden rounded-[32px] shadow-2xl border border-white/60 bg-white/10 backdrop-blur-md aspect-[4/5] group"
            >
              {/* Parallax Image Container */}
              <motion.div
                animate={{ scale: isHovered ? 1.03 : 1 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="w-full h-full cursor-pointer"
              >
                <img
                  src={aboutVisual}
                  alt="Intelligent Safety Protection"
                  className="w-full h-full object-cover rounded-[32px] transition duration-700"
                />
              </motion.div>

              {/* Glassmorphic decorative floating cards overlay to suggest intelligent protection */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="absolute top-8 left-8 bg-white/80 backdrop-blur-md px-4 py-2.5 rounded-2xl flex items-center gap-2 border border-white/40 shadow-md pointer-events-none"
              >
                <div className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-bold text-primary-deep tracking-wide">
                  AI Guardian Active
                </span>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="absolute bottom-8 right-8 bg-white/80 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-white/40 shadow-md text-left pointer-events-none"
              >
                <div className="text-[10px] uppercase font-extrabold tracking-widest text-secondary">
                  Path Optimizer
                </div>
                <div className="text-sm font-bold text-primary-deep mt-0.5">
                  Monitoring Surroundings...
                </div>
              </motion.div>
            </motion.div>

            {/* Elegant visual caption */}
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 0.6 }}
              viewport={{ once: true }}
              transition={{ delay: 0.8 }}
              className="text-[11px] font-bold text-center text-muted-foreground uppercase tracking-wider italic"
            >
              Empowering Journeys Through Intelligent Companion Design.
            </motion.p>
          </div>

          {/* Our Purpose */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-4 text-left text-muted-foreground leading-relaxed text-[15px]"
          >
            <h3 className="font-serif text-2xl font-bold text-primary-deep">Our Purpose</h3>
            <p>Our purpose extends beyond building innovative software.</p>
            <p>
              We strive to create an environment where technology becomes a source of confidence
              rather than complexity.
            </p>
            <p>
              By combining intelligent systems with thoughtful design, SHEield AI seeks to help
              people make informed decisions, remain aware of their surroundings, and feel supported
              throughout their journeys.
            </p>
            <p className="font-semibold text-primary-deep/90">
              Every feature, every interaction, and every design decision is guided by one central
              objective:
            </p>
            <div className="p-6 rounded-[24px] bg-[#6D2E5B] text-white font-bold text-base text-center shadow-lg">
              To help make everyday journeys safer, more confident, and more empowering.
            </div>
          </motion.div>

          {/* Core Objectives */}
          <div className="space-y-6">
            <h3 className="font-serif text-2xl font-bold text-primary-deep text-left">
              Core Objectives
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  icon: Cpu,
                  title: "AI Risk Prediction",
                  desc: "Analyze real-time data to identify potential safety risks before they occur.",
                },
                {
                  icon: Route,
                  title: "Smart Route Guidance",
                  desc: "Recommend safer travel routes using intelligent location analysis.",
                },
                {
                  icon: Siren,
                  title: "Emergency Support",
                  desc: "Instantly connect users with trusted contacts during emergencies.",
                },
                {
                  icon: UsersRound,
                  title: "Community Safety",
                  desc: "Encourage collaborative reporting and awareness to build safer communities.",
                },
              ].map((obj, idx) => (
                <motion.div
                  key={obj.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  className="glass p-5 rounded-[26px] border border-white/50 flex flex-col gap-3 bg-white/40"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F5C4BC] to-[#D9A4C8] text-white">
                    <obj.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-serif text-[16px] font-semibold text-primary-deep">
                      {obj.title}
                    </h4>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{obj.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Vision card (premium glass card) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass p-8 rounded-[32px] border border-white/60 shadow-xl text-left bg-gradient-to-br from-white/90 to-white/40"
          >
            <span className="text-xs uppercase font-extrabold tracking-widest text-secondary bg-white/80 px-3 py-1 rounded-full border border-white/40">
              Vision
            </span>
            <p className="mt-6 text-lg font-serif italic text-primary-deep leading-relaxed">
              "To create a future where every woman can travel freely, confidently, and
              independently with the support of intelligent digital protection that is always
              available when it matters most."
            </p>
          </motion.div>

          {/* Our Values Grid */}
          <div className="space-y-6">
            <h3 className="font-serif text-2xl font-bold text-primary-deep text-left">
              Our Values
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: "Empowerment",
                  desc: "Technology should inspire confidence and independence by helping people feel secure wherever they go.",
                },
                {
                  title: "Prevention",
                  desc: "The safest journey is the one where potential risks are identified before they become emergencies.",
                },
                {
                  title: "Compassion",
                  desc: "Every design decision should prioritize the well-being, dignity, and experiences of the people we aim to support.",
                },
                {
                  title: "Innovation",
                  desc: "Artificial Intelligence should solve meaningful human challenges and improve everyday life through responsible and thoughtful innovation.",
                },
              ].map((val, idx) => (
                <motion.div
                  key={val.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  whileHover={{ y: -4, boxShadow: "0 15px 30px -10px rgba(111, 44, 90, 0.12)" }}
                  className="glass-soft p-6 rounded-[28px] border border-white/60 shadow-sm text-left bg-white/60"
                >
                  <h4 className="font-serif text-lg font-bold text-primary-deep">{val.title}</h4>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{val.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Closing Statement Quote Block */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="p-8 rounded-[32px] bg-gradient-to-br from-[#6D2E5B] to-[#C97A72] text-white shadow-xl text-center relative overflow-hidden"
          >
            <div className="absolute top-2 left-4 text-7xl font-serif text-white/10 pointer-events-none">
              “
            </div>
            <p className="relative z-10 font-serif text-lg md:text-xl italic leading-relaxed">
              "Every journey begins with hope. Every destination deserves peace of mind. Through
              intelligent innovation, SHEield AI exists to make both possible."
            </p>
            <div className="relative z-10 mt-4 text-xs font-semibold uppercase tracking-wider text-white/80">
              — The SHEield AI Project
            </div>
          </motion.div>
        </div>

        {/* Right Column (50%): Editorial Story & Text details */}
        <div className="space-y-16 lg:space-y-20">
          {/* Section Badge & Main Heading */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6 text-left"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-accent/30 px-4 py-1.5 text-xs font-bold tracking-widest text-primary-deep ring-1 ring-white/60 shadow-sm uppercase">
              ABOUT SHEield AI
            </div>
            <h1 className="font-display text-[42px] leading-[1.08] text-foreground lg:text-[54px]">
              More Than Technology.
              <br />
              <span className="text-gradient">A Commitment to Safer Journeys.</span>
            </h1>
            <p className="text-lg font-medium leading-relaxed text-primary-deep/90 border-l-2 border-secondary pl-4 italic">
              "Creating a future where intelligence, compassion, and innovation come together to
              make every journey safer."
            </p>
          </motion.div>

          {/* Who We Are */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-4 text-left text-muted-foreground leading-relaxed text-[15px]"
          >
            <h3 className="font-serif text-2xl font-bold text-primary-deep">Who We Are</h3>
            <p>
              <strong>SHEield AI</strong> is an Artificial Intelligence-powered women's safety
              project built with a simple yet powerful belief:
            </p>
            <p className="font-semibold text-primary-deep/90 text-base leading-relaxed bg-[#6D2E5B]/5 px-4 py-3 rounded-2xl border-l-4 border-secondary">
              Every woman deserves the freedom to move through the world with confidence,
              independence, and peace of mind.
            </p>
            <p>
              Our identity is rooted in purpose rather than technology alone. While Artificial
              Intelligence is the foundation that powers the project, our true mission is to create
              experiences that inspire trust, reduce uncertainty, and support safer everyday
              journeys.
            </p>
            <p>
              We believe that meaningful innovation is measured not only by what it can achieve
              technically, but by the positive impact it creates in people's lives. SHEield AI
              represents that philosophy—bringing together intelligent technology and human-centered
              design to make safety more proactive, accessible, and reliable.
            </p>
          </motion.div>

          {/* What We Are */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-4 text-left text-muted-foreground leading-relaxed text-[15px]"
          >
            <h3 className="font-serif text-2xl font-bold text-primary-deep">What We Are</h3>
            <p>
              SHEield AI is more than an application—it is a digital safety companion designed to
              stand beside women throughout their daily journeys.
            </p>
            <p>
              Whether travelling to work, returning home late, visiting unfamiliar places, or
              navigating everyday routines, the project aims to provide reassurance through
              intelligent assistance rather than waiting for emergencies to occur.
            </p>
            <p>
              Instead of focusing only on reacting to danger, SHEield AI encourages prevention,
              awareness, preparedness, and informed decision-making. It supports users by helping
              them feel more confident about where they are going and how they get there.
            </p>
            <p>
              Our vision is to transform technology into a trusted companion that quietly works in
              the background, offering guidance when needed and helping users feel supported every
              step of the way.
            </p>
          </motion.div>

          {/* Why We Created SHEield AI */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-4 text-left text-muted-foreground leading-relaxed text-[15px]"
          >
            <h3 className="font-serif text-2xl font-bold text-primary-deep">
              Why We Created SHEield AI
            </h3>
            <p>
              Across the world, countless women continue to experience uncertainty while travelling.
            </p>
            <p>
              Simple everyday activities—walking home after work, commuting through unfamiliar
              areas, or travelling alone—can often bring unnecessary concern due to unpredictable
              surroundings, limited awareness, or delayed access to assistance.
            </p>
            <p className="font-semibold text-primary-deep">
              These challenges inspired the creation of SHEield AI.
            </p>
            <p>We asked ourselves a simple question:</p>
            <p className="font-serif text-xl font-bold text-primary-deep italic text-center py-4 px-6 bg-white rounded-3xl border border-[#6D2E5B]/10 shadow-sm leading-relaxed">
              "What if Artificial Intelligence could help people make safer decisions before
              situations became emergencies?"
            </p>
            <p>That question became the foundation of this project.</p>
            <p>
              SHEield AI was born from the belief that technology should not simply react when
              something goes wrong—it should actively help reduce risk, provide reassurance, and
              empower individuals through intelligent support.
            </p>
          </motion.div>

          {/* Looking Ahead */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-4 text-left text-muted-foreground leading-relaxed text-[15px]"
          >
            <h3 className="font-serif text-2xl font-bold text-primary-deep">
              Looking Towards the Future
            </h3>
            <p>SHEield AI represents only the beginning of a much larger vision.</p>
            <p>
              As technology continues to evolve, we aspire to build intelligent systems that become
              more aware, more supportive, and more capable of creating safer environments for
              communities everywhere.
            </p>
            <p>
              Our goal is to continue exploring new ways in which Artificial Intelligence can
              contribute to a future where personal safety is proactive rather than reactive, where
              confidence replaces uncertainty, and where innovation serves humanity with purpose.
            </p>
            <p className="font-semibold text-primary-deep/90">
              Every improvement we make brings us one step closer to that vision.
            </p>
          </motion.div>

          {/* CTA Row (premium closing section) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass p-8 rounded-[32px] border border-white/60 shadow-xl bg-white/80 text-left flex flex-col gap-6"
          >
            <div className="space-y-2">
              <h4 className="font-display text-2xl font-bold text-primary-deep">
                Together, Let's Build a Safer Tomorrow.
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Discover how SHEield AI is redefining women's safety through intelligent innovation,
                thoughtful design, and a shared commitment to creating safer journeys for everyone.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => {
                  document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#6D2E5B] hover:bg-[#5C274D] px-6.5 py-4 text-sm font-semibold text-white shadow-md transition hover:scale-[1.02] duration-300 cursor-pointer"
              >
                Explore Our Project
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </button>
              <button
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-2 rounded-full bg-white border border-[#6D2E5B]/20 hover:border-[#6D2E5B]/45 px-6.5 py-4 text-sm font-semibold text-primary-deep shadow-sm transition hover:scale-[1.02] duration-300 cursor-pointer"
              >
                Our Vision
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
