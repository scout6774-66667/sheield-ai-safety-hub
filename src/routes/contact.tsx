import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Sections";
import {
  Mail,
  Send,
  AlertOctagon,
  PhoneCall,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Info,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { submitContactInquiry, type ContactInquiryInput } from "@/lib/support.server";
import { toast } from "sonner";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Product Support — SHEield AI" },
      {
        name: "description",
        content:
          "Reach out to the SHEield AI product team for technical support, inquiries, and platform feedback. Note: This form is not an emergency dispatch service.",
      },
      {
        property: "og:title",
        content: "Contact Product Support — SHEield AI",
      },
      {
        property: "og:description",
        content:
          "Official product support and inquiry desk for SHEield AI. For emergencies, always dial 112 directly.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [formData, setFormData] = useState<ContactInquiryInput>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<{
    inquiryId: string;
    receivedAt: string;
    message: string;
  } | null>(null);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      errors.email = "Please provide a valid email address.";
    }

    if (!formData.subject.trim() || formData.subject.trim().length < 3) {
      errors.subject = "Subject must be at least 3 characters.";
    }

    if (!formData.message.trim() || formData.message.trim().length < 10) {
      errors.message = "Message must be at least 10 characters.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await submitContactInquiry({
        data: {
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
        },
      });

      if (res && res.success) {
        setSubmissionResult({
          inquiryId: res.inquiryId,
          receivedAt: res.receivedAt,
          message: res.message,
        });
        toast.success("Support inquiry submitted successfully.");
      } else {
        throw new Error("Server could not record your submission.");
      }
    } catch (err: any) {
      const errorMsg =
        err?.message ||
        "Could not save your inquiry right now due to a server connection error. Please try again or reach out to contact@sheield.ai.";
      setSubmitError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
    setFieldErrors({});
    setSubmitError(null);
    setSubmissionResult(null);
  };

  return (
    <main className="min-h-screen bg-warm overflow-x-hidden">
      <Navbar />

      {/* Hero Header */}
      <section className="pt-32 pb-12 px-6 lg:px-10 max-w-[1300px] mx-auto text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-accent/40 px-4 py-1.5 text-xs font-semibold tracking-wide text-primary-deep ring-1 ring-white/60 mb-6">
          <Mail className="h-4 w-4 text-primary" />
          <span>Product Assistance & Feedback</span>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-primary-deep leading-tight max-w-4xl mx-auto">
          Get in Touch with the <span className="text-secondary">SHEield AI Team</span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-muted-foreground font-medium max-w-2xl mx-auto leading-relaxed">
          Have questions about our personal safety companion, feature requests, or technical bug
          reports? Submit an inquiry to our product and engineering team.
        </p>
      </section>

      {/* Mandatory Emergency Disclaimer Alert */}
      <section className="pb-12 px-6 lg:px-10 max-w-[1100px] mx-auto">
        <div className="rounded-2xl p-6 sm:p-7 border border-[#F5A9A0] bg-[#FFF2F0] text-[#7A1E1E] flex flex-col sm:flex-row items-start gap-4 shadow-xs">
          <div className="h-10 w-10 rounded-full bg-[#F56B6B]/15 text-[#C93535] flex items-center justify-center shrink-0">
            <AlertOctagon className="h-6 w-6" />
          </div>
          <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed">
            <div className="font-serif font-bold text-base text-[#5C1515]">
              Important Emergency Disclaimer: Not an Emergency Dispatch Service
            </div>
            <p className="font-medium text-[#7A1E1E]">
              This contact form is strictly for software inquiries, account assistance, and
              technical feedback. It is{" "}
              <strong>NOT monitored for active emergency response or police dispatch</strong>. If
              you or someone you know is in immediate physical danger, harassment, or experiencing a
              medical emergency, please dial official emergency hotlines immediately:
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3 font-bold text-xs">
              <a
                href="tel:112"
                className="inline-flex items-center gap-1.5 bg-[#C93535] text-white px-3.5 py-1.5 rounded-full hover:bg-[#A82525] transition"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                <span>India · 112 (Emergency)</span>
              </a>
              <a
                href="tel:1091"
                className="inline-flex items-center gap-1.5 bg-white text-[#7A1E1E] border border-[#F5A9A0] px-3.5 py-1.5 rounded-full hover:bg-[#FAF1F6] transition"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                <span>Women Helpline · 1091</span>
              </a>
              <a
                href="tel:100"
                className="inline-flex items-center gap-1.5 bg-white text-[#7A1E1E] border border-[#F5A9A0] px-3.5 py-1.5 rounded-full hover:bg-[#FAF1F6] transition"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                <span>Police · 100</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Content: Contact Info & Support Form */}
      <section className="pb-24 px-6 lg:px-10 max-w-[1100px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (5 cols): Official Project Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl p-8 bg-white/80 border border-[#F1D6E2] shadow-sm space-y-6">
              <h2 className="font-serif text-2xl font-bold text-primary-deep">
                Official Support Channels
              </h2>

              <div className="space-y-4 text-xs sm:text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-2xl bg-[#FAF1F6] text-primary flex items-center justify-center shrink-0 border border-[#F1D6E2]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-bold text-primary-deep">Official Support Email</div>
                    <a
                      href="mailto:contact@sheield.ai"
                      className="text-primary hover:underline font-semibold"
                    >
                      contact@sheield.ai
                    </a>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      Monitored for technical bug reports and general inquiries.
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-2xl bg-[#FAF1F6] text-primary flex items-center justify-center shrink-0 border border-[#F1D6E2]">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-bold text-primary-deep">Support Hours</div>
                    <div className="text-foreground/80 font-medium">
                      Monday – Friday: 10:00 AM – 6:00 PM IST
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      Submissions outside regular hours are queued and processed the next business
                      day.
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-2xl bg-[#FAF1F6] text-primary flex items-center justify-center shrink-0 border border-[#F1D6E2]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-bold text-primary-deep">Data Privacy Commitment</div>
                    <div className="text-foreground/80 font-medium">
                      Encrypted and Strictly Confidential
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      Inquiries are stored securely in PostgreSQL and are never sold or shared with
                      commercial advertisers.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl p-6 bg-[#FAF1F6]/60 border border-[#EDCFDD] space-y-2 text-xs text-[#5A365F]">
              <div className="font-bold text-primary flex items-center gap-1.5">
                <Info className="h-4 w-4" />
                <span>Rate Limiting & Abuse Protection</span>
              </div>
              <p className="leading-relaxed">
                To prevent automated spam and server denial-of-service, our endpoint enforces a rate
                limit of 5 submissions per 10-minute window per IP address and email.
              </p>
            </div>
          </div>

          {/* Right Column (7 cols): Submission Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl p-8 sm:p-10 bg-white/95 border border-white/80 shadow-md space-y-6">
              {submissionResult ? (
                // Success State
                <div className="py-8 text-center space-y-4">
                  <div className="h-16 w-16 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto shadow-xs">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-primary-deep">
                    Inquiry Received Successfully
                  </h3>
                  <p className="text-sm text-foreground/85 max-w-md mx-auto leading-relaxed font-medium">
                    {submissionResult.message}
                  </p>
                  <div className="p-4 rounded-2xl bg-[#FFF9F6] border border-[#F1D6E2] max-w-md mx-auto text-xs space-y-1 text-left">
                    <div className="text-muted-foreground">
                      <span className="font-bold text-primary-deep">Ticket ID:</span>{" "}
                      <span className="font-mono">{submissionResult.inquiryId}</span>
                    </div>
                    <div className="text-muted-foreground">
                      <span className="font-bold text-primary-deep">Received At:</span>{" "}
                      <span>{new Date(submissionResult.receivedAt).toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                  <div className="pt-4">
                    <button
                      onClick={handleResetForm}
                      className="inline-flex items-center gap-2 rounded-full bg-primary-deep px-6 py-2.5 text-xs font-semibold text-white hover:bg-primary-hover transition shadow-sm cursor-pointer"
                    >
                      <span>Send Another Inquiry</span>
                    </button>
                  </div>
                </div>
              ) : (
                // Input Form
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="space-y-1">
                    <h2 className="font-serif text-2xl font-bold text-primary-deep">
                      Send a Message
                    </h2>
                    <p className="text-xs text-muted-foreground font-medium">
                      All fields marked with an asterisk (<span className="text-primary">*</span>)
                      are required.
                    </p>
                  </div>

                  {submitError && (
                    <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5 leading-relaxed">
                      <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold">Submission Error</div>
                        <div>{submitError}</div>
                      </div>
                    </div>
                  )}

                  {/* Name */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-bold text-primary-deep uppercase tracking-wider"
                    >
                      Your Full Name <span className="text-primary">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Priya Sharma"
                      disabled={isSubmitting}
                      className={`w-full rounded-2xl border px-4 py-3 text-sm text-foreground bg-[#FFF9F6]/40 focus:bg-white focus:outline-none transition ${
                        fieldErrors.name
                          ? "border-red-400 focus:border-red-500"
                          : "border-[#F1D6E2] focus:border-primary"
                      }`}
                    />
                    {fieldErrors.name && (
                      <p className="text-[11px] font-semibold text-red-600">{fieldErrors.name}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-bold text-primary-deep uppercase tracking-wider"
                    >
                      Email Address <span className="text-primary">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. priya@example.com"
                      disabled={isSubmitting}
                      className={`w-full rounded-2xl border px-4 py-3 text-sm text-foreground bg-[#FFF9F6]/40 focus:bg-white focus:outline-none transition ${
                        fieldErrors.email
                          ? "border-red-400 focus:border-red-500"
                          : "border-[#F1D6E2] focus:border-primary"
                      }`}
                    />
                    {fieldErrors.email && (
                      <p className="text-[11px] font-semibold text-red-600">{fieldErrors.email}</p>
                    )}
                  </div>

                  {/* Subject */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-bold text-primary-deep uppercase tracking-wider"
                    >
                      Subject <span className="text-primary">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="e.g. Feedback on Route Planner or Account Assistance"
                      disabled={isSubmitting}
                      className={`w-full rounded-2xl border px-4 py-3 text-sm text-foreground bg-[#FFF9F6]/40 focus:bg-white focus:outline-none transition ${
                        fieldErrors.subject
                          ? "border-red-400 focus:border-red-500"
                          : "border-[#F1D6E2] focus:border-primary"
                      }`}
                    />
                    {fieldErrors.subject && (
                      <p className="text-[11px] font-semibold text-red-600">
                        {fieldErrors.subject}
                      </p>
                    )}
                  </div>

                  {/* Message */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-bold text-primary-deep uppercase tracking-wider"
                    >
                      Message Details <span className="text-primary">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Please provide details regarding your inquiry, bug observed, or suggestion..."
                      disabled={isSubmitting}
                      className={`w-full rounded-2xl border px-4 py-3 text-sm text-foreground bg-[#FFF9F6]/40 focus:bg-white focus:outline-none transition resize-y ${
                        fieldErrors.message
                          ? "border-red-400 focus:border-red-500"
                          : "border-[#F1D6E2] focus:border-primary"
                      }`}
                    />
                    {fieldErrors.message && (
                      <p className="text-[11px] font-semibold text-red-600">
                        {fieldErrors.message}
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary-deep px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-primary-hover hover:scale-[1.01] disabled:opacity-60 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          <span>Submitting Inquiry...</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Support Inquiry</span>
                          <Send className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
