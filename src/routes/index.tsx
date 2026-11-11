import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import {
  Features,
  HowItWorks,
  AIIntelligence,
  Testimonials,
  Newsletter,
  Footer,
} from "@/components/landing/Sections";
import { CinematicLogoIntro, type IntroStage } from "@/components/landing/CinematicLogoIntro";
import { shouldPlayCinematicIntro, markCinematicIntroSeen } from "@/lib/intro-storage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SHEield AI — Smart Technology. Stronger Women. Safer Tomorrow." },
      {
        name: "description",
        content:
          "AI-powered safety companion for women — real-time alerts, AI safe routes, silent SOS, journey guardian, and safe zone finder.",
      },
      {
        property: "og:title",
        content: "SHEield AI — Smart Technology. Stronger Women. Safer Tomorrow.",
      },
      {
        property: "og:description",
        content:
          "AI-powered safety companion for women. Real-time alerts, safe routes, silent SOS.",
      },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
    scripts: [
      {
        children: `try{var s=localStorage.getItem("sheield_intro_seen_v1");var r=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(s==="true"||r){document.documentElement.classList.add("sheield-intro-bypassed");}else{document.documentElement.classList.add("sheield-intro-active");}}catch(e){document.documentElement.classList.add("sheield-intro-bypassed");}`,
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  const [stage, setStage] = useState<IntroStage>("checking");

  useEffect(() => {
    // Client-side resolution of intro decision
    if (stage !== "checking") return;

    if (!shouldPlayCinematicIntro()) {
      // Returning visitor, reduced motion, or storage error: reveal homepage directly
      setStage("complete");
      if (typeof document !== "undefined") {
        document.documentElement.classList.remove("sheield-intro-active");
        document.documentElement.classList.add("sheield-intro-bypassed");
      }
      return;
    }

    // Eligible first-time visitor:
    // Mark as seen immediately so any reload or return visit never repeats
    markCinematicIntroSeen();
    setStage("playing");
  }, [stage]);

  const isHomepageInteractive = stage === "complete" || stage === "exiting";

  return (
    <main className="min-h-screen bg-warm overflow-x-hidden relative">
      {/* Intro Overlay Manager: covers full screen during checking, playing, and exiting */}
      {stage !== "complete" && (
        <CinematicLogoIntro
          stage={stage}
          onExit={() => setStage("exiting")}
          onComplete={() => setStage("complete")}
        />
      )}

      {/* Homepage Content: concealed and non-interactive until exit transition begins */}
      <div
        id="homepage-content"
        inert={!isHomepageInteractive}
        className={
          isHomepageInteractive
            ? "opacity-100 transition-opacity duration-600 ease-out"
            : "opacity-0 pointer-events-none select-none invisible"
        }
      >
        <Navbar />
        <Hero />
        <HowItWorks />
        <AIIntelligence />
        <Testimonials />
        <Newsletter />
        <Footer />
      </div>
    </main>
  );
}
