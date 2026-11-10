import { createFileRoute, Link } from "@tanstack/react-router";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Sections";
import {
  BrainCircuit,
  Compass,
  Layers,
  ShieldCheck,
  AlertTriangle,
  History,
  Radio,
  CloudSun,
  MapPin,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  ShieldAlert,
  Scale,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/auth.server";

export const Route = createFileRoute("/safety-intelligence")({
  head: () => ({
    meta: [
      { title: "Safety Intelligence & Risk Methodology — SHEield AI" },
      {
        name: "description",
        content:
          "Explore the evidence-based spatial safety scoring engine in SHEield AI. Learn how routes are analyzed, how incidents match actual geometry, and how data coverage is transparently communicated.",
      },
      {
        property: "og:title",
        content: "Safety Intelligence & Risk Methodology — SHEield AI",
      },
      {
        property: "og:description",
        content:
          "Evidence-based, location-aware corridor evaluation with spatial buffering, temporal weighting, and transparent data coverage indicators.",
      },
    ],
  }),
  component: SafetyIntelligencePage,
});

export function SafetyIntelligencePage() {
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    getCurrentUser().then((res) => {
      if (res?.user) setCurrentUser(res.user);
    });
  }, []);

  const toolDestination = currentUser
    ? "/dashboard?tab=Safety Intelligence"
    : `/login?redirect=${encodeURIComponent("/dashboard?tab=Safety Intelligence")}`;

  return (
    <main className="min-h-screen bg-warm overflow-x-hidden">
      <Navbar />

      {/* Hero Header */}
      <section className="pt-32 pb-16 px-6 lg:px-10 max-w-[1300px] mx-auto text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent/40 px-4 py-1.5 text-xs font-semibold tracking-wide text-primary-deep ring-1 ring-white/60 mb-6">
          <BrainCircuit className="h-4 w-4 text-primary" />
          <span>Evidence-Based Spatial Heuristics</span>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-primary-deep leading-tight max-w-4xl mx-auto">
          How SHEield AI Evaluates <span className="text-secondary">Route & Area Safety</span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-muted-foreground font-medium max-w-3xl mx-auto leading-relaxed">
          SHEield AI avoids arbitrary guesses and black-box speculation. Our Safety Intelligence
          engine integrates deterministic spatial buffer geometry, temporal decay models,
          environmental observations, and audited machine learning pipelines to present transparent
          risk assessments with honest coverage disclosures.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link
            to={toolDestination}
            className="inline-flex items-center gap-2 rounded-full bg-primary-deep px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-primary-hover hover:scale-[1.02] cursor-pointer"
          >
            <span>Open Safety Intelligence</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="#methodology"
            className="glass rounded-full px-6 py-3.5 text-sm font-medium text-foreground/80 hover:text-primary transition"
          >
            Review Scoring Formula
          </a>
        </div>
      </section>

      {/* Core Principle Callout */}
      <section className="pb-16 px-6 lg:px-10 max-w-[1300px] mx-auto">
        <div className="rounded-3xl p-8 sm:p-10 border border-[#F1D6E2] bg-white/80 backdrop-blur-md shadow-[0_4px_24px_rgba(92,29,74,0.04)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6D2E5B] bg-[#FAF1F6] px-3 py-1 rounded-full border border-[#EDCFDD]">
              <ShieldAlert className="h-3.5 w-3.5 text-primary" />
              <span>Foundational Transparency Axiom</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-primary-deep">
              Absence of Reports Does Not Equal Proven Safety
            </h2>
            <p className="text-sm sm:text-base text-foreground/85 leading-relaxed font-medium">
              A location without recent news articles or community flags may simply suffer from
              under-reporting, sparse telemetry, or lack of active members. Similarly, historical
              incidents do not automatically make a street dangerous today. SHEield AI explicitly
              computes a <strong>Data Coverage Factor</strong> so you always know when an assessment
              is backed by rich data versus when the system is operating with limited evidence.
            </p>
          </div>

          <div className="lg:col-span-4 p-6 rounded-2xl bg-[#FFF9F6] border border-[#F1D6E2] space-y-3">
            <div className="text-xs font-bold text-primary uppercase tracking-wider">
              Scoring Integrity Standard
            </div>
            <div className="text-2xl font-serif font-bold text-primary-deep">
              Zero Speculation Guarantee
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              When weather, crime benchmarks, or route details are unreachable, SHEield AI never
              invents synthetic confidence numbers or fabricated incident counts.
            </p>
          </div>
        </div>
      </section>

      {/* 3 Pillars Breakdown */}
      <section id="methodology" className="pb-20 px-6 lg:px-10 max-w-[1300px] mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-primary">
            Mathematical Architecture
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-primary-deep">
            The Three Evaluation Pillars
          </h2>
          <p className="text-sm text-muted-foreground font-medium">
            Every safety score (0–100) is calculated from a weighted combination of three distinct
            data inputs, normalized by verified availability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Pillar 1 */}
          <div className="rounded-3xl p-8 bg-white/80 border border-[#F1D6E2] shadow-sm space-y-4 relative flex flex-col justify-between">
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-[#FAF1F6] text-primary flex items-center justify-center border border-[#F1D6E2]">
                <History className="h-6 w-6" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Baseline Anchor
                </span>
                <span className="text-xs font-extrabold text-primary bg-[#FAF1F6] px-2.5 py-0.5 rounded-full border border-primary/10">
                  40% Weight
                </span>
              </div>
              <h3 className="font-serif text-xl font-bold text-primary-deep">
                Historical Crime Statistics
              </h3>
              <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed font-medium">
                Derived from verified municipal records, National Crime Records Bureau (NCRB)
                district baselines, and historical spatial crime distributions. Provides a stable
                statistical foundation reflecting multi-year district safety trends.
              </p>
            </div>
            <div className="pt-4 border-t border-primary/10 text-[11px] text-muted-foreground">
              Evaluated using localized municipal district mappings and geographic centroids.
            </div>
          </div>

          {/* Pillar 2 */}
          <div className="rounded-3xl p-8 bg-white/80 border border-[#F1D6E2] shadow-sm space-y-4 relative flex flex-col justify-between">
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-[#FAF1F6] text-primary flex items-center justify-center border border-[#F1D6E2]">
                <Radio className="h-6 w-6" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Dynamic Recency
                </span>
                <span className="text-xs font-extrabold text-primary bg-[#FAF1F6] px-2.5 py-0.5 rounded-full border border-primary/10">
                  35% Weight
                </span>
              </div>
              <h3 className="font-serif text-xl font-bold text-primary-deep">
                Recent Incident Evidence
              </h3>
              <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed font-medium">
                Consists of verified women's safety news articles, police notices, and member-filed
                community hazard reports. Applies an exponential temporal decay function so events
                occurring within recent days carry greater weight than events months ago.
              </p>
            </div>
            <div className="pt-4 border-t border-primary/10 text-[11px] text-muted-foreground">
              Temporal decay half-life ensures obsolete reports do not permanently stigmatize areas.
            </div>
          </div>

          {/* Pillar 3 */}
          <div className="rounded-3xl p-8 bg-white/80 border border-[#F1D6E2] shadow-sm space-y-4 relative flex flex-col justify-between">
            <div className="space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-[#FAF1F6] text-primary flex items-center justify-center border border-[#F1D6E2]">
                <CloudSun className="h-6 w-6" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Immediate Context
                </span>
                <span className="text-xs font-extrabold text-primary bg-[#FAF1F6] px-2.5 py-0.5 rounded-full border border-primary/10">
                  25% Weight
                </span>
              </div>
              <h3 className="font-serif text-xl font-bold text-primary-deep">
                Current Environmental Factors
              </h3>
              <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed font-medium">
                Real-time observations including Open-Meteo weather codes (heavy rain, fog, storms),
                solar zenith time (daylight vs. late-night travel advisories), street illumination
                reports, and proximity to open 24/7 safe havens or police stations.
              </p>
            </div>
            <div className="pt-4 border-t border-primary/10 text-[11px] text-muted-foreground">
              Adjusts dynamically based on current time of travel and active meteorological
              warnings.
            </div>
          </div>
        </div>
      </section>

      {/* Spatial Geometry Matching Explanation */}
      <section className="pb-20 px-6 lg:px-10 max-w-[1300px] mx-auto">
        <div className="rounded-3xl p-8 sm:p-12 bg-white/90 border border-white/80 shadow-md space-y-8">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary bg-[#FAF1F6] px-3 py-1 rounded-full border border-primary/10">
              <Layers className="h-3.5 w-3.5 text-primary" />
              <span>Route Corridor Buffering</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-primary-deep">
              Matching Incidents to Actual Route Geometry
            </h2>
            <p className="text-sm sm:text-base text-foreground/85 leading-relaxed font-medium">
              Many conventional safety apps aggregate crime across entire municipal boroughs or pin
              events occurring 15 kilometers away onto your travel screen. SHEield AI implements
              deterministic spatial corridor geometry:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="p-6 rounded-2xl bg-[#FFF9F6] border border-[#F1D6E2] space-y-3">
              <div className="font-serif text-lg font-bold text-primary-deep flex items-center gap-2">
                <Compass className="h-5 w-5 text-primary" />
                <span>Polyline Buffering</span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                When you compare routes between an origin and destination, our server computes a
                corridor buffer (250m for walking, 800m for driving/transit) around the route's
                actual vector polyline.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#FFF9F6] border border-[#F1D6E2] space-y-3">
              <div className="font-serif text-lg font-bold text-primary-deep flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                <span>Location Precision Tiers</span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Every incident record contains an explicit precision indicator:{" "}
                <strong>City Centroid</strong> (broad, not mapped to specific streets),{" "}
                <strong>Locality</strong> (neighborhood-level), or <strong>Coordinate</strong>{" "}
                (exact address/intersection).
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#FFF9F6] border border-[#F1D6E2] space-y-3">
              <div className="font-serif text-lg font-bold text-primary-deep flex items-center gap-2">
                <Scale className="h-5 w-5 text-primary" />
                <span>Dynamic Weight Renormalization</span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                If a route crosses a sector where historical crime tables are unpopulated or weather
                telemetry is offline, the remaining verified factors are renormalized to 100% and
                the reduced coverage is explicitly disclosed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Machine Learning Pipeline Governance */}
      <section className="pb-24 px-6 lg:px-10 max-w-[1300px] mx-auto">
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-br from-[#FAF1F6] to-[#FFF9F6] border border-[#F1D6E2] space-y-8">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary bg-white px-3 py-1 rounded-full border border-primary/15">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>Machine Learning & Governance</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-primary-deep">
              Audited ML Models in Shadow & Assisted Modes
            </h2>
            <p className="text-sm sm:text-base text-foreground/85 leading-relaxed font-medium">
              We treat machine learning as an assistive tool, not an infallible authority. In
              SHEield AI:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl bg-white border border-[#F1D6E2] space-y-2">
              <div className="font-serif text-sm font-bold text-primary-deep">
                Deterministic Baseline
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Production scoring is anchored by deterministic weighted linear formulas that can be
                audited and verified mathematically at every step.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#F1D6E2] space-y-2">
              <div className="font-serif text-sm font-bold text-primary-deep">
                XGBoost Shadow Mode
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Trained Gradient Boosting models run in shadow validation, comparing predicted risk
                corridors against real historical data without overriding human rule bounds.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#F1D6E2] space-y-2">
              <div className="font-serif text-sm font-bold text-primary-deep">
                Source Traceability
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Every news incident or hazard citation displays the verified publisher source URL,
                author, and extraction timestamp for independent user inspection.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#F1D6E2] space-y-2">
              <div className="font-serif text-sm font-bold text-primary-deep">
                Zero Fabricated Confidence
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                We never display artificial "99.8% safe" percentages. Scores reflect comparative
                heuristics accompanied by explicit coverage ratings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="pb-24 px-6 lg:px-10 max-w-[1300px] mx-auto text-center">
        <div className="rounded-3xl p-10 sm:p-14 bg-gradient-to-br from-primary-deep via-[#6D2E5B] to-[#4A1535] text-white shadow-xl space-y-6">
          <h2 className="font-display text-3xl sm:text-4xl text-white">
            Ready to Plan Your Next Journey?
          </h2>
          <p className="max-w-xl mx-auto text-sm sm:text-base text-white/80 font-medium leading-relaxed">
            Enter your destination, compare route corridor alternatives, and explore real-time
            safety assessments in the interactive dashboard tool.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Link
              to={toolDestination}
              className="rounded-full bg-white px-7 py-3.5 text-sm font-bold text-primary-deep hover:bg-accent transition shadow-lg cursor-pointer inline-flex items-center gap-2"
            >
              <span>Open Safety Intelligence Tool</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/features"
              className="glass rounded-full border border-white/30 px-7 py-3.5 text-sm font-bold text-white hover:bg-white/10 transition cursor-pointer"
            >
              Explore All Platform Features
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
