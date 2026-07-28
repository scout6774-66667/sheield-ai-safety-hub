import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/landing/Navbar";
import { AboutUs, Footer } from "@/components/landing/Sections";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — SHEield AI" },
      {
        name: "description",
        content:
          "Learn more about the SHEield AI project, our mission, vision, and the technology behind intelligent safety companion.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <main className="min-h-screen bg-warm overflow-x-hidden">
      <Navbar />
      <div className="pt-6">
        <AboutUs />
      </div>
      <Footer />
    </main>
  );
}
