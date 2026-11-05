import { createFileRoute } from "@tanstack/react-router";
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
  }),
  component: Landing,
});

function Landing() {
  return (
    <main className="min-h-screen bg-warm overflow-x-hidden">
      <Navbar />
      <Hero />
      <HowItWorks />
      <AIIntelligence />
      <Testimonials />
      <Newsletter />
      <Footer />
    </main>
  );
}
