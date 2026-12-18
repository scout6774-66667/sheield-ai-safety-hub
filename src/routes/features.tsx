import { createFileRoute, Link } from "@tanstack/react-router";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Sections";
import {
  Car,
  Route as RouteIcon,
  ShieldAlert,
  Siren,
  MapPin,
  BrainCircuit,
  UsersRound,
  Newspaper,
  FileSpreadsheet,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Info,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/auth.server";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Features & Capabilities — SHEield AI" },
      {
        name: "description",
        content:
          "Comprehensive guide to SHEield AI personal safety features: Ride Verification, Safe Route, Journey Guardian, SOS Emergency, Safe Zones, Safety Intelligence, Her Community, Safety News, and Incident Reporting.",
      },
      {
        property: "og:title",
        content: "Features & Capabilities — SHEield AI",
      },
      {
        property: "og:description",
        content:
          "Explore the real, evidence-based safety features built into SHEield AI, including permissions, workflows, and documented limitations.",
      },
    ],
  }),
  component: FeaturesPage,
});

interface FeatureDetail {
  id: string;
  tabName: string;
  badge: string;
  title: string;
  icon: any;
  purpose: string;
  whatYouCanDo: string[];
  howToUse: string[];
  prerequisites: string[];
  limitations: string[];
  actionLabel: string;
}

const APP_FEATURES: FeatureDetail[] = [
  {
    id: "ride-verification",
    tabName: "Ride Verification",
    badge: "Pre-Boarding Transit",
    title: "Ride Verification",
    icon: Car,
    purpose:
      "Helps commuters cross-reference and record taxi, rideshare, or auto-rickshaw details prior to boarding to reduce boarding uncertainty and spoofing risks.",
    whatYouCanDo: [
      "Validate Indian license plate syntax against standard RTO format conventions (e.g. WB02AB1234).",
      "Record vehicle make, model, color, driver name, and booking platform (Uber, Ola, Rapido, Taxi, etc.).",
      "Save verification logs tied to your personal safety history.",
      "Instantly share vehicle and trip information with emergency contacts before stepping inside.",
    ],
    howToUse: [
      "Navigate to Ride Verification in the dashboard.",
      "Input the vehicle registration number, driver name, and vehicle details.",
      "Review the state/RTO format detection and verification feedback.",
      "Tap 'Share Ride with Contacts' to immediately broadcast vehicle details to your emergency circle.",
    ],
    prerequisites: [
      "User account sign-in.",
      "Camera permission (if utilizing OCR plate scanner) or manual plate entry.",
      "Configured emergency contacts in your profile for automated sharing.",
    ],
    limitations: [
      "Does not connect to live government VAHAN / Parivahan RTO servers or state police databases.",
      "Validates syntactic plate formatting and matches against local user logs; cannot legally verify driver licenses or mechanical fitness.",
      "Camera plate recognition depends on ambient lighting and lens clarity; always manually confirm license plate digits.",
    ],
    actionLabel: "Open Ride Verification",
  },
  {
    id: "safe-route",
    tabName: "Safe Route",
    badge: "Navigation & Corridors",
    title: "Safe Route Planner",
    icon: RouteIcon,
    purpose:
      "Evaluates travel corridors between origin and destination to suggest walking, transit, cycling, and driving paths weighted by verified safety indicators.",
    whatYouCanDo: [
      "Search and geocode origins and destinations across Indian cities and municipalities.",
      "Compare multiple route alternatives with safety scores, distance, estimated travel time, and elevation.",
      "Inspect street lighting coverage, crowd density observations, and active road hazard advisories along each path.",
      "Select a preferred path and launch journey monitoring directly.",
    ],
    howToUse: [
      "Open Safe Route in the dashboard.",
      "Enter your starting point and destination address or landmark.",
      "Select your travel mode (Walking, Driving, Transit, Cycling).",
      "Compare the route cards, inspect corridor badges (e.g., 'Well-lit Corridor', 'High Activity'), and tap 'Start Journey'.",
    ],
    prerequisites: [
      "Internet connectivity for OpenStreetMap / Nominatim geocoding and routing services.",
      "Optional browser location permission to auto-populate your current coordinates as origin.",
    ],
    limitations: [
      "Routing geometry is calculated using open-source OpenStreetMap (OSRM) cartography.",
      "Safety scores reflect available local crime records, lighting notes, and community reports. The absence of reported incidents along a route does not guarantee the complete absence of danger.",
      "Does not provide audio-guided turn-by-turn spoken GPS voice navigation like commercial turn-by-turn driving apps.",
    ],
    actionLabel: "Open Safe Route Planner",
  },
  {
    id: "journey-guardian",
    tabName: "Journey Guardian",
    badge: "Active Trip Monitoring",
    title: "Journey Guardian",
    icon: ShieldAlert,
    purpose:
      "Monitors your travel progress in real-time, prompts periodic check-in responses, and detects significant corridor deviations or unresponsive travel.",
    whatYouCanDo: [
      "Set automated check-in timers (e.g. every 5, 10, or 15 minutes) during late-night or solitary trips.",
      "Confirm safety with a single tap on the interactive check-in prompt.",
      "Trigger progressive escalation if a check-in is missed after a grace period.",
      "Automatically log trip milestones and position fixes to an encrypted session log.",
    ],
    howToUse: [
      "Start a new trip in Journey Guardian with an intended destination and estimated arrival time.",
      "Choose your preferred check-in interval and activate monitoring.",
      "When prompted by the check-in banner or chime, tap 'I am Safe'.",
      "Upon safely reaching your destination, tap 'Complete Journey' to end active monitoring.",
    ],
    prerequisites: [
      "Continuous browser location (GPS) access enabled.",
      "Active user account with emergency contact name and telephone number configured.",
      "Browser tab kept active or foregrounded to avoid aggressive mobile OS background timer sleep.",
    ],
    limitations: [
      "Mobile web browsers may throttle timers and GPS polling when the phone screen is locked or battery-saver mode is active.",
      "Emergency push notifications use Firebase Cloud Messaging (FCM) rather than SMS and require registered contact devices plus server Firebase Admin credentials.",
      "Does not contact emergency dispatch (112/police) automatically upon missed check-in; escalates to your private emergency contacts.",
    ],
    actionLabel: "Open Journey Guardian",
  },
  {
    id: "sos-emergency",
    tabName: "SOS Emergency",
    badge: "Immediate Distress",
    title: "Silent SOS Emergency",
    icon: Siren,
    purpose:
      "Provides an immediate, high-priority distress mechanism to broadcast your GPS coordinates to trusted emergency contacts and dial emergency helplines.",
    whatYouCanDo: [
      "Trigger an instantaneous SOS alert with a single prominent red button.",
      "Utilize a 5-second countdown grace period to cancel accidental activations.",
      "Automatically attach current latitude, longitude, and reverse-geocoded address to the alert payload.",
      "Directly dial national emergency services (India 112, Women Helpline 1091, Police 100) through your phone's native dialer.",
      "Activate an optional high-decibel local audible siren to deter attackers in public spaces.",
    ],
    howToUse: [
      "Open the SOS Emergency tab or click the persistent emergency SOS indicator in the navigation bar.",
      "Press and hold the SOS button or activate silent mode.",
      "If accidental, tap 'Cancel' during the 5-second countdown grace window.",
      "Once activated, tap the helpline buttons to immediately place a voice call to emergency services.",
    ],
    prerequisites: [
      "User account sign-in.",
      "GPS location permission to capture coordinates at time of distress.",
      "Device with cellular dialer capability to place telephone calls.",
    ],
    limitations: [
      "SHEield AI is a software companion; it is not a police department or private security force.",
      "Triggering SOS creates high-priority database alerts and initiates dialer intents on your device, but cannot guarantee immediate physical police arrival.",
      "In life-threatening situations where phone interaction is safe, always dial 112 directly.",
    ],
    actionLabel: "Open SOS Emergency",
  },
  {
    id: "safe-zones",
    tabName: "Safe Zones",
    badge: "Verified Havens",
    title: "Safe Zones & Haven Finder",
    icon: MapPin,
    purpose:
      "Interactive GIS spatial directory of verified emergency facilities, 24/7 pharmacies, police stations, hospitals, and designated women's shelters.",
    whatYouCanDo: [
      "Locate the nearest police stations, government hospitals, and women's assistance booths on an interactive map.",
      "Filter facilities by category (Police, Medical, 24/7 Pharmacy, Shelter, Safe Haven).",
      "View verified operational hours, contact telephone numbers, and real-time distance calculations.",
      "Click turn-by-turn directions to navigate directly to the haven entrance.",
    ],
    howToUse: [
      "Navigate to Safe Zones in the dashboard.",
      "Allow location detection or use the interactive map centered on your municipality.",
      "Select a category filter pill (e.g., 'Police Stations' or 'Hospitals').",
      "Click on any facility pin to open the facility card with verified phone numbers and directions.",
    ],
    prerequisites: [
      "Location permission to calculate proximity distances automatically; falls back to city center view if denied.",
    ],
    limitations: [
      "Facility contact numbers and hours reflect database records and OpenStreetMap verified data; temporary closures or relocations may occur.",
      "Does not reserve beds, triage medical appointments, or guarantee police officer availability inside the facility.",
    ],
    actionLabel: "Open Safe Zones",
  },
  {
    id: "safety-intelligence",
    tabName: "Safety Intelligence",
    badge: "Risk Assessment Engine",
    title: "Safety Intelligence Engine",
    icon: BrainCircuit,
    purpose:
      "Multi-factor, evidence-based spatial safety assessment engine combining municipal crime statistics, localized news, lighting, weather, and community reports.",
    whatYouCanDo: [
      "Inspect composite safety scores (0–100) calculated transparently with visible weights.",
      "Review the three constituent score pillars: Historical Baseline (40%), Recent Evidence (35%), and Current Environmental Conditions (25%).",
      "Read data coverage indicators that openly explain missing or unverified inputs rather than fabricating numbers.",
      "Switch map layers to visualize police stations, lighting quality, active road hazards, and crowdsourced pins.",
    ],
    howToUse: [
      "Open Safety Intelligence in the dashboard.",
      "Select an area or enter a route corridor to trigger an assessment.",
      "Examine the 'Factors Affecting Safety Score' card to understand exact factor contributions.",
      "Read the evidence-backed Key Insights list with cited data sources.",
    ],
    prerequisites: ["User authentication."],
    limitations: [
      "Scores represent mathematical models based on available public data, news archives, and reports; they do not predict individual criminal behavior.",
      "When external data providers (e.g. weather or historical municipal tables) are unavailable, the engine renormalizes weights and discloses missing coverage honestly.",
      "A high safety score indicates favorable recorded indicators, but does not guarantee total immunity from risk.",
    ],
    actionLabel: "Open Safety Intelligence",
  },
  {
    id: "her-community",
    tabName: "Community",
    badge: "Women-Only Network",
    title: "Her Community",
    icon: UsersRound,
    purpose:
      "A private, safe, moderated social network for approved women members to share local safety updates, transit experiences, and mutual assistance in neighborhood circles.",
    whatYouCanDo: [
      "Apply for membership by accepting community safety guidelines and submitting a verification statement.",
      "Publish discussions, local safety alerts, and photos with automatic client-side EXIF/GPS coordinate stripping.",
      "React with 'Support', bookmark important updates, and exchange constructive advice in post comments.",
      "Join location-specific safety circles (e.g., Kolkata Night Commuters, Campus Network) and participate in circle chat.",
      "Maintain pseudonymity using community display names without exposing real legal names or personal account photos.",
    ],
    howToUse: [
      "Open the Community tab in your dashboard.",
      "If not yet approved, submit your membership statement and accept the community guidelines.",
      "Once approved by a moderator, compose posts, join circles, or chat with verified circle members.",
    ],
    prerequisites: [
      "Strictly enforced approved membership status (moderator reviewed).",
      "Acceptance of women-only safety guidelines and anti-harassment policy.",
    ],
    limitations: [
      "Membership applications require review by human community moderators before posting or chat access is unlocked.",
      "Photo uploads are strictly restricted to raster image formats (JPEG, PNG, WebP) with up to 5 photos per post.",
      "Private circle posts and chat messages are isolated to circle members and cannot be seen by outsiders or unapproved users.",
    ],
    actionLabel: "Open Her Community",
  },
  {
    id: "safety-news",
    tabName: "Safety News",
    badge: "Curated Journalism",
    title: "Safety News & Alerts",
    icon: Newspaper,
    purpose:
      "Curated, localized safety news aggregator focused strictly on women's safety, legal rights, and urban security across Indian cities and states.",
    whatYouCanDo: [
      "Browse verified articles from reputable regional and national news publications.",
      "Filter coverage by city, state, or incident category (Harassment, Transit, Legal Updates, Safe Initiatives).",
      "Inspect original source publisher URLs and publication datelines.",
      "Bookmark articles for offline reference or personal research.",
    ],
    howToUse: [
      "Access Safety News directly via `/safety-news` or through the dashboard.",
      "Use the search box or location selector to view stories relevant to your area.",
      "Click on any article card to read the factual summary and visit the original publisher source.",
    ],
    prerequisites: ["Publicly accessible to all visitors without mandatory login."],
    limitations: [
      "News articles are sourced from third-party media RSS feeds and verified publisher APIs; SHEield AI does not operate an independent investigative newsroom.",
      "Articles behind strict paywalls or publisher error pages (soft-404s) are quarantined by our server validator.",
      "News coverage reflects events that have already been reported; absence of news reports does not denote absence of safety concerns.",
    ],
    actionLabel: "Open Safety News",
  },
  {
    id: "my-reports",
    tabName: "My Reports",
    badge: "Crowdsourced Safety",
    title: "Community Hazard Reporting",
    icon: FileSpreadsheet,
    purpose:
      "Enables users to document and track localized urban hazards—such as broken street lights, suspicious loitering, harassment, and unsafe transit stops.",
    whatYouCanDo: [
      "Submit geotagged hazard and incident reports with category, severity level, description, and time.",
      "Attach evidence URLs or photographs to corroborate reports.",
      "Track report review progress (Pending, Under Review, Verified, Resolved, Rejected).",
      "Help other community members identify persistent infrastructure failures or unlit corridors.",
    ],
    howToUse: [
      "Navigate to My Reports in the dashboard.",
      "Tap 'Report an Incident' and pin the location on the map.",
      "Select the incident category (e.g. 'Poor Lighting' or 'Harassment') and severity.",
      "Provide a factual description and submit. Monitor the status badge as community verifications arrive.",
    ],
    prerequisites: [
      "User account sign-in.",
      "Location permission to auto-detect current coordinates, or manual map pin placement.",
    ],
    limitations: [
      "Filing a community report on SHEield AI does not file an official First Information Report (FIR) with law enforcement agencies.",
      "Reports undergo review and community verification to prevent spam, defamation, or false reports.",
      "In situations requiring immediate police intervention or active crime reporting, users must contact the police directly via 112.",
    ],
    actionLabel: "Open My Reports",
  },
];

function FeaturesPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    getCurrentUser().then((res) => {
      if (res?.user) setCurrentUser(res.user);
    });
  }, []);

  return (
    <main className="min-h-screen bg-warm overflow-x-hidden">
      <Navbar />

      {/* Hero Header */}
      <section className="pt-32 pb-16 px-6 lg:px-10 max-w-[1300px] mx-auto text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent/40 px-4 py-1.5 text-xs font-semibold tracking-wide text-primary-deep ring-1 ring-white/60 mb-6">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span>SHEield AI Product Capabilities</span>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-primary-deep leading-tight max-w-4xl mx-auto">
          Complete Safety Features Built for{" "}
          <span className="text-secondary">Real-World Protection</span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-muted-foreground font-medium max-w-2xl mx-auto leading-relaxed">
          SHEield AI combines proactive spatial intelligence, trip monitoring, crowdsourced
          moderation, and immediate distress response into one unified companion. Explore each
          capability, its practical usage, required permissions, and documented limitations.
        </p>

        {/* Quick jump anchor bar */}
        <div className="mt-10 flex flex-wrap justify-center gap-2.5 max-w-4xl mx-auto">
          {APP_FEATURES.map((f) => (
            <a
              key={f.id}
              href={`#${f.id}`}
              className="glass px-3.5 py-1.5 rounded-full text-xs font-medium text-foreground/80 hover:text-primary hover:border-primary/30 transition"
            >
              {f.title}
            </a>
          ))}
        </div>
      </section>

      {/* Feature Deep-Dive Cards */}
      <section className="pb-24 px-6 lg:px-10 max-w-[1300px] mx-auto space-y-16">
        {APP_FEATURES.map((feature, idx) => {
          const Icon = feature.icon;
          const targetUrl = `/dashboard?tab=${encodeURIComponent(feature.tabName)}`;
          const destination = currentUser
            ? targetUrl
            : `/login?redirect=${encodeURIComponent(targetUrl)}`;

          return (
            <div
              key={feature.id}
              id={feature.id}
              className="scroll-mt-28 rounded-3xl p-8 sm:p-10 lg:p-12 border border-white/80 bg-white/70 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-8"
            >
              {/* Feature Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-primary/10">
                <div className="flex items-start sm:items-center gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#F5C4BC] to-[#D9A4C8] text-white flex items-center justify-center shrink-0 shadow-md">
                    <Icon className="h-7 w-7" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] uppercase font-bold tracking-wider text-primary bg-[#FAF1F6] px-2.5 py-0.5 rounded-full border border-primary/10">
                        {feature.badge}
                      </span>
                      <span className="text-xs text-muted-foreground font-semibold">
                        Module 0{idx + 1}
                      </span>
                    </div>
                    <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-primary-deep">
                      {feature.title}
                    </h2>
                  </div>
                </div>

                <div>
                  <Link
                    to={destination}
                    className="inline-flex items-center gap-2 rounded-full bg-primary-deep px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-primary-hover hover:scale-[1.02] cursor-pointer"
                  >
                    <span>{feature.actionLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Purpose */}
              <div className="space-y-2">
                <h3 className="font-serif text-lg font-bold text-primary-deep flex items-center gap-2">
                  <Info className="h-4 w-4 text-primary" />
                  <span>Purpose</span>
                </h3>
                <p className="text-sm sm:text-base text-foreground/85 leading-relaxed font-medium">
                  {feature.purpose}
                </p>
              </div>

              {/* 2-Column Grid: What you can do & How to use */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* What you can do */}
                <div className="p-6 rounded-2xl bg-[#FFF9F6]/90 border border-[#F1D6E2] space-y-3">
                  <h4 className="font-serif text-base font-bold text-primary-deep flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                    <span>What You Can Do</span>
                  </h4>
                  <ul className="space-y-2 text-xs sm:text-sm text-foreground/80 leading-relaxed font-medium">
                    {feature.whatYouCanDo.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-primary font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* How to use */}
                <div className="p-6 rounded-2xl bg-[#FFF9F6]/90 border border-[#F1D6E2] space-y-3">
                  <h4 className="font-serif text-base font-bold text-primary-deep flex items-center gap-2">
                    <ArrowRight className="h-4 w-4 text-primary shrink-0" />
                    <span>How to Use It</span>
                  </h4>
                  <ol className="space-y-2 text-xs sm:text-sm text-foreground/80 leading-relaxed font-medium list-decimal list-inside">
                    {feature.howToUse.map((step, i) => (
                      <li key={i} className="leading-relaxed">
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* 2-Column Grid: Permissions & Documented Limitations */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-2">
                {/* Permissions & Prerequisites */}
                <div className="p-6 rounded-2xl bg-white/90 border border-slate-200/80 space-y-2.5">
                  <h4 className="font-serif text-sm font-bold text-foreground flex items-center gap-2">
                    <Lock className="h-4 w-4 text-slate-600 shrink-0" />
                    <span>Permissions & Prerequisites</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-muted-foreground leading-relaxed">
                    {feature.prerequisites.map((req, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-slate-400">✓</span>
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Current Limitations */}
                <div className="p-6 rounded-2xl bg-[#FAF1F6]/70 border border-[#EDCFDD] space-y-2.5">
                  <h4 className="font-serif text-sm font-bold text-[#6D2E5B] flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-[#C94A6E] shrink-0" />
                    <span>Current Documented Limitations</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-[#5A365F] leading-relaxed">
                    {feature.limitations.map((lim, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#C94A6E] font-bold">!</span>
                        <span>{lim}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Bottom CTA Banner */}
      <section className="pb-24 px-6 lg:px-10 max-w-[1300px] mx-auto text-center">
        <div className="rounded-3xl p-10 sm:p-14 bg-gradient-to-br from-primary-deep via-[#6D2E5B] to-[#4A1535] text-white shadow-xl space-y-6">
          <h2 className="font-display text-3xl sm:text-4xl text-white">
            Experience Proactive Personal Safety Today
          </h2>
          <p className="max-w-xl mx-auto text-sm sm:text-base text-white/80 font-medium leading-relaxed">
            Create your account to configure your emergency contacts, plan safer routes, verify
            vehicles, and join verified neighborhood community circles.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Link
              to={currentUser ? "/dashboard" : "/signup"}
              className="rounded-full bg-white px-7 py-3.5 text-sm font-bold text-primary-deep hover:bg-accent transition shadow-lg cursor-pointer"
            >
              {currentUser ? "Open Safety Dashboard" : "Sign Up for Free"}
            </Link>
            <Link
              to="/safety-intelligence"
              className="glass rounded-full border border-white/30 px-7 py-3.5 text-sm font-bold text-white hover:bg-white/10 transition cursor-pointer"
            >
              Learn About Safety Intelligence
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
