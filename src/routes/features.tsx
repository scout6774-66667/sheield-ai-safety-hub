import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/landing/Navbar";
import { Features, Footer } from "@/components/landing/Sections";

export const Route = createFileRoute("/features")({
  head: () => ({
    meta: [
      { title: "Features — SHEield AI" },
      {
        name: "description",
        content:
          "Explore the advanced AI safety features of SHEield AI, including Safe Route Planner, Silent SOS, and Journey Guardian.",
      },
    ],
  }),
  component: FeaturesPage,
});

function FeaturesPage() {
  return (
    <main className="min-h-screen bg-warm overflow-x-hidden">
      <Navbar />
      <div className="pt-6">
        <Features />
      </div>
      <Footer />
    </main>
  );
}
