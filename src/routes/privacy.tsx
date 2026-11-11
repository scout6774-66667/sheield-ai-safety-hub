import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, Lock, EyeOff, Mail, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Sections";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — SHEield AI" },
      {
        name: "description",
        content:
          "Learn how SHEield AI protects your personal information, location privacy, and communication preferences.",
      },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <main className="min-h-screen bg-warm overflow-x-hidden flex flex-col justify-between">
      <Navbar />

      <article className="mx-auto max-w-[900px] px-6 py-16 lg:py-24 w-full">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary-deep mb-8 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Homepage
        </Link>

        <header className="mb-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary-deep ring-1 ring-primary/20 mb-4">
            <Lock className="h-3.5 w-3.5" /> Privacy & Data Sovereignty
          </div>
          <h1 className="font-display text-4xl font-bold tracking-tight text-primary-deep sm:text-5xl">
            SHEield AI Privacy Policy
          </h1>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg">
            Last Updated: November 2026. Your safety, autonomy, and privacy are the foundation of
            everything we build.
          </p>
        </header>

        <div className="space-y-10 text-primary-deep/90 leading-relaxed text-base sm:text-lg">
          <section className="rounded-2xl border border-primary/10 bg-white/70 p-6 sm:p-8 backdrop-blur shadow-sm">
            <div className="flex items-center gap-3 text-primary font-bold text-xl mb-3">
              <ShieldCheck className="h-6 w-6 text-primary" />
              1. Our Safety-First Privacy Commitment
            </div>
            <p className="text-muted-foreground text-sm sm:text-base">
              SHEield AI is engineered specifically to protect women and vulnerable commuters. We
              operate under strict data minimization principles: we only collect the minimum
              telemetry required to keep you safe during active journeys or verify critical safety
              advisories.
            </p>
          </section>

          <section className="rounded-2xl border border-primary/10 bg-white/70 p-6 sm:p-8 backdrop-blur shadow-sm">
            <div className="flex items-center gap-3 text-primary font-bold text-xl mb-3">
              <Mail className="h-6 w-6 text-primary" />
              2. Newsletter & Advisory Communications
            </div>
            <p className="text-muted-foreground text-sm sm:text-base">
              When you subscribe to the "Stay Updated, Stay Safe" newsletter, we follow strict
              double opt-in verification. Your subscription remains pending until you explicitly
              click the confirmation link sent to your email.
            </p>
            <ul className="mt-3 list-disc pl-6 text-sm sm:text-base text-muted-foreground space-y-2">
              <li>
                We will never sell, rent, or trade your email address to advertisers or third
                parties.
              </li>
              <li>
                Every email includes a secure, one-click unsubscribe link that requires no login or
                password.
              </li>
              <li>
                You may permanently delete your email record at any time by contacting our privacy
                team.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-primary/10 bg-white/70 p-6 sm:p-8 backdrop-blur shadow-sm">
            <div className="flex items-center gap-3 text-primary font-bold text-xl mb-3">
              <EyeOff className="h-6 w-6 text-primary" />
              3. Anonymous Community & Incident Reporting
            </div>
            <p className="text-muted-foreground text-sm sm:text-base">
              Community safety reports, safe zone reviews, and photo uploads are scrubbed of EXIF
              GPS metadata. You may choose to publish reports anonymously without disclosing your
              real name, phone number, or profile picture.
            </p>
          </section>

          <section className="rounded-2xl border border-primary/10 bg-white/70 p-6 sm:p-8 backdrop-blur shadow-sm">
            <div className="flex items-center gap-3 text-primary font-bold text-xl mb-3">
              <Lock className="h-6 w-6 text-primary" />
              4. Security & Encryption Standards
            </div>
            <p className="text-muted-foreground text-sm sm:text-base">
              All data transmitted to SHEield AI servers is encrypted using modern TLS 1.3
              cryptographic protocols. Sensitive fields such as emergency contacts and SOS audit
              trails are protected with AES-GCM 256-bit envelope encryption.
            </p>
          </section>

          <section className="border-t border-primary/10 pt-8 text-sm text-muted-foreground">
            <p>
              Questions or data access requests? Contact our Data Protection Officer at{" "}
              <a href="mailto:privacy@sheield.ai" className="font-semibold text-primary underline">
                privacy@sheield.ai
              </a>{" "}
              or submit a request through our{" "}
              <Link to="/contact" className="font-semibold text-primary underline">
                Contact & Support page
              </Link>
              .
            </p>
          </section>
        </div>
      </article>

      <Footer />
    </main>
  );
}
