import { useState } from "react";
import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import {
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  Mail,
  ShieldAlert,
} from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Sections";
import { confirmSubscriptionFn } from "@/lib/newsletter.server";

export const Route = createFileRoute("/newsletter/confirm")({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      token: typeof search.token === "string" ? search.token : "",
    };
  },
  head: () => ({
    meta: [
      { title: "Confirm Subscription — SHEield AI" },
      {
        name: "description",
        content:
          "Confirm your subscription to SHEield AI safety advisories, community news, and product updates.",
      },
    ],
  }),
  component: NewsletterConfirmPage,
});

function NewsletterConfirmPage() {
  const { token } = useSearch({ from: "/newsletter/confirm" });
  const [status, setStatus] = useState<
    "ready" | "submitting" | "success" | "already_confirmed" | "expired" | "invalid"
  >(token ? "ready" : "invalid");
  const [message, setMessage] = useState<string>(
    token
      ? "Please click the button below to complete your double opt-in verification and activate your subscription."
      : "No confirmation token was provided. Please check the link in your email or submit your address on the homepage.",
  );
  const [email, setEmail] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (!token) {
      setStatus("invalid");
      return;
    }

    setStatus("submitting");

    try {
      const res = await confirmSubscriptionFn({
        data: { token },
      });

      if (res.success) {
        setEmail(res.email || null);
        if (res.alreadyConfirmed) {
          setStatus("already_confirmed");
          setMessage(res.message);
        } else {
          setStatus("success");
          setMessage(res.message);
        }
      } else {
        if (res.reason === "expired") {
          setStatus("expired");
          setMessage(res.message);
        } else {
          setStatus("invalid");
          setMessage(res.message);
        }
      }
    } catch (err: unknown) {
      setStatus("invalid");
      setMessage(
        err instanceof Error
          ? err.message
          : "Could not confirm your subscription due to a server error. Please try again later.",
      );
    }
  };

  return (
    <main className="min-h-screen bg-warm overflow-x-hidden flex flex-col justify-between">
      <Navbar />

      <section className="mx-auto max-w-[800px] px-6 py-20 lg:py-28 w-full">
        <div className="relative overflow-hidden rounded-[32px] border border-primary/10 bg-white/80 p-8 shadow-xl backdrop-blur sm:p-12 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary-deep">
            {status === "ready" && <Mail className="h-9 w-9 text-primary-deep" />}
            {status === "submitting" && (
              <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary/30 border-t-primary" />
            )}
            {(status === "success" || status === "already_confirmed") && (
              <CheckCircle2 className="h-9 w-9 text-emerald-600" />
            )}
            {status === "expired" && <Clock className="h-9 w-9 text-amber-600" />}
            {status === "invalid" && <AlertCircle className="h-9 w-9 text-rose-600" />}
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary-deep ring-1 ring-primary/20 mb-4">
            <Mail className="h-3.5 w-3.5" /> Newsletter Confirmation
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight text-primary-deep sm:text-4xl">
            {status === "ready" && "Confirm Your Subscription"}
            {status === "submitting" && "Activating Subscription..."}
            {status === "success" && "Subscription Confirmed!"}
            {status === "already_confirmed" && "Subscription Already Active"}
            {status === "expired" && "Confirmation Link Expired"}
            {status === "invalid" && "Invalid Confirmation Link"}
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
            {message}
          </p>

          {status === "ready" && (
            <div className="mt-8">
              <button
                type="button"
                onClick={handleConfirm}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary-deep px-9 py-4 text-base font-semibold text-white shadow-lg transition hover:bg-primary-deep/90 cursor-pointer"
              >
                Yes, Confirm My Subscription
                <ArrowRight className="h-5 w-5" />
              </button>
              <p className="mt-4 text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5 text-primary/60" />
                Explicit button confirmation protects you against automated email security crawlers.
              </p>
            </div>
          )}

          {email && (status === "success" || status === "already_confirmed") && (
            <div className="mx-auto mt-4 inline-block rounded-full bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
              {email}
            </div>
          )}

          {(status === "success" ||
            status === "already_confirmed" ||
            status === "expired" ||
            status === "invalid") && (
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary-deep px-8 py-3.5 font-medium text-white shadow-md transition hover:bg-primary-deep/90 sm:w-auto"
              >
                Back to Home
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/safety-intelligence"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/20 bg-white px-8 py-3.5 font-medium text-primary-deep transition hover:bg-primary/5 sm:w-auto"
              >
                <ShieldCheck className="h-4 w-4 text-primary" />
                Explore Safety Intelligence
              </Link>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
