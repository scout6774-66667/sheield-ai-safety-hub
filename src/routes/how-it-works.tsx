import { createFileRoute, Link } from "@tanstack/react-router";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Sections";
import {
  UserPlus,
  Sliders,
  Compass,
  FileCheck,
  Eye,
  ShieldCheck,
  UsersRound,
  HelpCircle,
  ArrowRight,
  ChevronDown,
  Lock,
  AlertTriangle,
  PhoneCall,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/auth.server";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How It Works — Step-by-Step Guide & FAQs | SHEield AI" },
      {
        name: "description",
        content:
          "Step-by-step product walkthrough of SHEield AI: account setup, permissions, journey planning, vehicle verification, Her Community moderation, and real product FAQs.",
      },
      {
        property: "og:title",
        content: "How It Works — Step-by-Step Guide & FAQs | SHEield AI",
      },
      {
        property: "og:description",
        content:
          "Understand how to use SHEield AI safely and effectively: 6 core steps, Her Community membership review, and verified FAQs.",
      },
    ],
  }),
  component: HowItWorksPage,
});

const STEPS = [
  {
    step: "01",
    title: "Create an Account or Sign In",
    icon: UserPlus,
    description:
      "Sign in securely using your email and password or Google authentication. Your personal identity is protected with encrypted session tokens and PBKDF2 password hashing.",
    actionable:
      "Sign up in less than a minute. Your private profile is separate from any community pseudonyms you choose to adopt later.",
  },
  {
    step: "02",
    title: "Configure Safety Profile & Trusted Contacts",
    icon: Sliders,
    description:
      "Add trusted emergency contacts with their names, relationships, and direct phone numbers. Set your preferred check-in frequencies, emergency SMS preferences, and privacy toggles.",
    actionable:
      "Navigate to Profile to configure multiple trusted contacts who will receive your SOS coordinates and trip escalation alerts.",
  },
  {
    step: "03",
    title: "Choose the Relevant Safety Module",
    icon: Compass,
    description:
      "Select the right tool for your immediate situation from your responsive Safety Dashboard: Safe Route planner for commute planning, Ride Verification before boarding a cab, Safe Zones to find nearby havens, or Her Community for peer advice.",
    actionable: "Switch effortlessly between modules via desktop tabs or mobile navigation.",
  },
  {
    step: "04",
    title: "Enter Journey or Vehicle Information",
    icon: FileCheck,
    description:
      "Provide destination addresses for route calculations or enter vehicle license plates, driver name, and vehicle details before entering an auto-rickshaw, cab, or rideshare.",
    actionable:
      "Our system validates Indian registration plate structure, detects the issuing state/district RTO, and records trip verification details.",
  },
  {
    step: "05",
    title: "Review Available Evidence & Coverage Limitations",
    icon: Eye,
    description:
      "Inspect the corridor assessment, verified recent news articles, street illumination notes, and the Data Coverage Factor. Remember that absence of reports does not guarantee complete absence of danger.",
    actionable:
      "Check the 'Factors Affecting Safety Score' breakdown to see exact data contributions before beginning your trip.",
  },
  {
    step: "06",
    title: "Active Monitoring, Community Support & SOS",
    icon: ShieldCheck,
    description:
      "Launch Journey Guardian to keep active check-in timers running. If unexpected delays or deviations occur, confirm your safety with one tap. In immediate danger, press the SOS button to alert contacts and dial 112.",
    actionable:
      "Report unlit street sections or hazards along your route in 'My Reports' to help keep other women informed.",
  },
];

const FAQS = [
  {
    q: "When and why does SHEield AI request my location permissions?",
    a: "Location permission is requested only for features that calculate spatial proximity: detecting nearest Safe Zones, planning routes from your current position, capturing coordinates during an active SOS distress call, and logging progress in Journey Guardian. If you deny location access, you can still manually enter origin/destination addresses and explore city-center map views without sharing your live GPS.",
  },
  {
    q: "How does Ride Verification differ from official state RTO vehicle verification?",
    a: "SHEield AI performs structural syntax validation against official Indian vehicle registration conventions (state codes, RTO district digits, series, and numbers) and cross-checks against verified user logs. It does NOT have automated, live integration with state police databases or the Ministry of Road Transport (VAHAN). It is designed to prevent boarding wrong/unregistered cabs, but you must always manually inspect license plate digits and driver identity before stepping in.",
  },
  {
    q: "What happens if an external service or weather provider is temporarily unavailable?",
    a: "SHEield AI adheres to a strict zero-speculation policy. If Open-Meteo weather feeds, geocoding servers, or historical crime tables are offline, the scoring engine renormalizes weights across active verified evidence, explicitly labels the missing data in the assessment card, and lowers the Data Coverage Factor. We never invent fake confidence scores or fabricate numbers.",
  },
  {
    q: "Why is Her Community access restricted to approved members and how does review work?",
    a: "Her Community is a moderated, women-only safety network. To prevent harassment, trolling, and unsolicited marketing, membership applications require accepting community safety guidelines and providing a brief verification statement. Applications are reviewed by female community moderators before posting, photo sharing, or circle chat access is granted.",
  },
  {
    q: "Does triggering the Silent SOS directly contact the police or dispatch an ambulance?",
    a: "No. SHEield AI is a personal software companion, not a government law enforcement or municipal emergency dispatch service. Activating SOS broadcasts an urgent in-app distress event with your exact GPS coordinates to your configured emergency contacts and provides single-tap dialer shortcuts to official emergency helplines (India 112, Women Helpline 1091, Police 100). In an active life-threatening crisis, dial 112 directly whenever possible.",
  },
  {
    q: "How are incident reports verified before appearing on the public safety map?",
    a: "Community reports submitted via 'My Reports' enter a Pending state. Moderators review them for factual language and lack of defamatory/doxxing claims, and the system cross-references location precision against nearby published news reports and community verifications before upgrading the status to 'Verified'. This prevents false alarms and preserves map credibility.",
  },
];

function HowItWorksPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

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
          <HelpCircle className="h-4 w-4 text-primary" />
          <span>Product Walkthrough & FAQs</span>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-primary-deep leading-tight max-w-4xl mx-auto">
          How SHEield AI Protects <span className="text-secondary">Your Daily Journeys</span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-muted-foreground font-medium max-w-2xl mx-auto leading-relaxed">
          From trip planning and pre-ride vehicle verification to active journey check-ins and
          moderated community advice, follow our simple step-by-step workflow to get the most out of
          your safety companion.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link
            to={currentUser ? "/dashboard" : "/signup"}
            className="inline-flex items-center gap-2 rounded-full bg-primary-deep px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-primary-hover hover:scale-[1.02] cursor-pointer"
          >
            <span>{currentUser ? "Open Safety Dashboard" : "Get Started for Free"}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="#steps"
            className="glass rounded-full px-6 py-3.5 text-sm font-medium text-foreground/80 hover:text-primary transition"
          >
            Explore 6-Step Workflow
          </a>
        </div>
      </section>

      {/* 6 Step Walkthrough */}
      <section id="steps" className="pb-24 px-6 lg:px-10 max-w-[1300px] mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Step-by-Step Experience
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-primary-deep">
            Six Steps to Confident Travel
          </h2>
          <p className="text-sm text-muted-foreground font-medium">
            Designed for intuitive use during routine commutes as well as rapid activation in
            moments of distress.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className="rounded-3xl p-8 bg-white/80 border border-[#F1D6E2] shadow-sm space-y-5 flex flex-col justify-between hover:shadow-md transition"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-3xl font-extrabold text-primary/25">
                      {s.step}
                    </span>
                    <div className="h-12 w-12 rounded-2xl bg-[#FAF1F6] text-primary flex items-center justify-center border border-[#F1D6E2]">
                      <Icon className="h-6 w-6" />
                    </div>
                  </div>

                  <h3 className="font-serif text-xl font-bold text-primary-deep">{s.title}</h3>
                  <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed font-medium">
                    {s.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-primary/10 text-xs text-muted-foreground font-medium leading-relaxed bg-[#FFF9F6] p-3.5 rounded-2xl border border-primary/5">
                  <span className="font-bold text-primary block mb-0.5">Recommended Action:</span>
                  {s.actionable}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Her Community Moderation Spotlight */}
      <section className="pb-24 px-6 lg:px-10 max-w-[1300px] mx-auto">
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-br from-[#FAF1F6] via-white to-[#FFF9F6] border border-[#F1D6E2] shadow-md space-y-8">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary bg-white px-3 py-1 rounded-full border border-primary/15">
              <UsersRound className="h-3.5 w-3.5 text-primary" />
              <span>Women-Only Network Verification</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-primary-deep">
              Her Community Membership & Moderation
            </h2>
            <p className="text-sm sm:text-base text-foreground/85 leading-relaxed font-medium">
              Unlike open social media where women frequently face harassment, doxxing, and
              unsolicited messages, Her Community is a safe, women-only haven with a human
              moderation workflow:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="p-6 rounded-2xl bg-white border border-[#F1D6E2] space-y-3">
              <div className="h-9 w-9 rounded-full bg-[#FAF1F6] text-primary flex items-center justify-center font-bold text-sm">
                1
              </div>
              <h4 className="font-serif text-lg font-bold text-primary-deep">
                Application & Guidelines
              </h4>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Members choose a pseudonym display name, accept strict community safety rules, and
                submit a brief statement on how they plan to support other women in their city.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[#F1D6E2] space-y-3">
              <div className="h-9 w-9 rounded-full bg-[#FAF1F6] text-primary flex items-center justify-center font-bold text-sm">
                2
              </div>
              <h4 className="font-serif text-lg font-bold text-primary-deep">
                Moderator Human Review
              </h4>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Trained female moderators review pending applications in an audit queue. Bad actors,
                trolls, and non-conforming accounts are rejected before gaining access.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[#F1D6E2] space-y-3">
              <div className="h-9 w-9 rounded-full bg-[#FAF1F6] text-primary flex items-center justify-center font-bold text-sm">
                3
              </div>
              <h4 className="font-serif text-lg font-bold text-primary-deep">
                Safe Circles & EXIF Stripping
              </h4>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Approved members can post safety alerts and chat in private circles. All photo
                uploads automatically have EXIF and GPS metadata stripped to protect home and work
                privacy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="pb-24 px-6 lg:px-10 max-w-[1100px] mx-auto space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Clear Answers
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-primary-deep">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-muted-foreground font-medium">
            Factual answers regarding permissions, emergency response boundaries, and data handling.
          </p>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-[#F1D6E2] bg-white/80 overflow-hidden shadow-xs transition"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full text-left p-6 sm:p-7 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#FFF9F6]/50 transition"
                  aria-expanded={isOpen}
                >
                  <span className="font-serif text-base sm:text-lg font-bold text-primary-deep">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 text-primary shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 sm:px-7 sm:pb-7 text-xs sm:text-sm text-foreground/80 leading-relaxed font-medium border-t border-primary/5 pt-4">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="pb-24 px-6 lg:px-10 max-w-[1300px] mx-auto text-center">
        <div className="rounded-3xl p-10 sm:p-14 bg-gradient-to-br from-primary-deep via-[#6D2E5B] to-[#4A1535] text-white shadow-xl space-y-6">
          <h2 className="font-display text-3xl sm:text-4xl text-white">
            Ready to Experience SHEield AI?
          </h2>
          <p className="max-w-xl mx-auto text-sm sm:text-base text-white/80 font-medium leading-relaxed">
            Join thousands of women who navigate their daily commutes with proactive intelligence
            and trusted community support.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Link
              to={currentUser ? "/dashboard" : "/signup"}
              className="rounded-full bg-white px-7 py-3.5 text-sm font-bold text-primary-deep hover:bg-accent transition shadow-lg cursor-pointer"
            >
              {currentUser ? "Open Safety Dashboard" : "Create Account"}
            </Link>
            <Link
              to="/contact"
              className="glass rounded-full border border-white/30 px-7 py-3.5 text-sm font-bold text-white hover:bg-white/10 transition cursor-pointer"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
