import { useState } from "react";
import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import {
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  MailCheck,
  ShieldAlert,
} from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Sections";
import { unsubscribeFn } from "@/lib/newsletter.server";

export const Route = createFileRoute("/newsletter/unsubscribe")({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      token: typeof search.token === "string" ? search.token : "",
    };
  },
  head: () => ({
    meta: [
      { title: "Unsubscribe — SHEield AI Newsletter" },
      {
        name: "description",
        content: "Manage your subscription preferences for SHEield AI email communications.",
      },
    ],
  }),
  component: NewsletterUnsubscribePage,
});

function NewsletterUnsubscribePage() {
  const { token } = useSearch({ from: "/newsletter/unsubscribe" });
  const [status, setStatus] = useState<
    "ready" | "submitting" | "success" | "already_unsubscribed" | "invalid"
  >(token ? "ready" : "invalid");
  const [message, setMessage] = useState<string>(
    token
      ? "Please click below to confirm that you want to unsubscribe from all SHEield AI newsletter communications."
      : "No unsubscribe token was provided. If you clicked a link in an email, please ensure the entire link was copied.",
  );
  const [email, setEmail] = useState<string | null>(null);

  const handleUnsubscribe = async () => {
    if (!token) {
      setStatus("invalid");
      return;
    }

    setStatus("submitting");

    try {
      const res = await unsubscribeFn({
        data: { token },
      });

      if (res.success) {
        setEmail(res.email || null);
        if (res.alreadyUnsubscribed) {
          setStatus("already_unsubscribed");
          setMessage(res.message);
        } else {
          setStatus("success");
          setMessage(res.message);
        }
      } else {
        setStatus("invalid");
        setMessage(res.message);
      }
    } catch (err: unknown) {
      setStatus("invalid");
      setMessage(
        err instanceof Error
          ? err.message
          : "Could not process your unsubscribe request due to a server error.",
      );
    }
  };

  return (
    <main className="min-h-screen bg-warm overflow-x-hidden flex flex-col justify-between">
      <Navbar />

      <section className="mx-auto max-w-[800px] px-6 py-20 lg:py-28 w-full">
        <div className="relative overflow-hidden rounded-[32px] border border-primary/10 bg-white/80 p-8 shadow-xl backdrop-blur sm:p-12 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary-deep">
            {status === "ready" && <MailCheck className="h-9 w-9 text-slate-600" />}
            {status === "submitting" && (
              <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary/30 border-t-primary" />
            )}
            {(status === "success" || status === "already_unsubscribed") && (
              <CheckCircle2 className="h-9 w-9 text-emerald-600" />
            )}
            {status === "invalid" && <AlertCircle className="h-9 w-9 text-rose-600" />}
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary-deep ring-1 ring-primary/20 mb-4">
            Unsubscribe Preferences
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight text-primary-deep sm:text-4xl">
            {status === "ready" && "Confirm Unsubscribe"}
            {status === "submitting" && "Processing Request..."}
            {status === "success" && "Unsubscribed Successfully"}
            {status === "already_unsubscribed" && "Already Unsubscribed"}
            {status === "invalid" && "Invalid Unsubscribe Request"}
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
            {message}
          </p>

          {status === "ready" && (
            <div className="mt-8">
              <button
                type="button"
                onClick={handleUnsubscribe}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-600 px-9 py-4 text-base font-semibold text-white shadow-lg transition hover:bg-rose-700 cursor-pointer"
              >
                Yes, Unsubscribe Me
                <ArrowRight className="h-5 w-5" />
              </button>
              <p className="mt-4 text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5 text-primary/60" />
                Explicit confirmation prevents pre-fetching email security scanners from
                unsubscribing you accidentally.
              </p>
            </div>
          )}

          {email && (status === "success" || status === "already_unsubscribed") && (
            <div className="mx-auto mt-4 inline-block rounded-full bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
              {email}
            </div>
          )}

          <p className="mx-auto mt-4 max-w-md text-xs text-muted-foreground">
            Changed your mind in the future? You can resubscribe anytime by entering your email in
            the newsletter form on the SHEield AI homepage.
          </p>

          {(status === "success" || status === "already_unsubscribed" || status === "invalid") && (
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary-deep px-8 py-3.5 font-medium text-white shadow-md transition hover:bg-primary-deep/90 sm:w-auto"
              >
                Return to Homepage
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/features"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/20 bg-white px-8 py-3.5 font-medium text-primary-deep transition hover:bg-primary/5 sm:w-auto"
              >
                <ShieldCheck className="h-4 w-4 text-primary" />
                Explore Safety Features
              </Link>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
