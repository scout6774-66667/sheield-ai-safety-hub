import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { requestPasswordReset, resetPassword } from "@/lib/auth.server";
import { Shield, Mail, Lock, ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import logoImg from "@/assets/logo.png";

export const Route = createFileRoute("/forgot-password")({
  component: ForgotPasswordPage,
});

const requestSchema = z.object({
  email: z.string().email("Invalid email address"),
});

const resetFormSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number")
      .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RequestInput = z.infer<typeof requestSchema>;
type ResetInput = z.infer<typeof resetFormSchema>;

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("token");
    }
    return null;
  });
  const [isSuccess, setIsSuccess] = useState(false);

  const requestForm = useForm<RequestInput>({
    resolver: zodResolver(requestSchema),
    defaultValues: { email: "" },
  });

  const resetForm = useForm<ResetInput>({
    resolver: zodResolver(resetFormSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onRequestSubmit = async (data: RequestInput) => {
    setIsLoading(true);
    try {
      const res = await requestPasswordReset({ data });
      if (res.success) {
        toast.success(res.message);
        setIsSuccess(true);
      } else {
        toast.error("Failed to generate reset link.");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to process request.");
    } finally {
      setIsLoading(false);
    }
  };

  const onResetSubmit = async (data: ResetInput) => {
    if (!resetToken) return;
    setIsLoading(true);
    try {
      const res = await resetPassword({
        data: {
          token: resetToken,
          password: data.password,
        },
      });

      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Password Updated Successfully! Redirecting to Login...");
        setTimeout(() => {
          navigate({ to: "/login" });
        }, 1800);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to reset password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9F6] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-accent/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-primary/10 blur-[130px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center px-4">
        <Link to="/" className="inline-flex items-center gap-3 mx-auto">
          <img src={logoImg} alt="SHEield AI Logo" className="h-11 w-11 object-contain" />
          <div className="leading-tight text-left">
            <div className="font-display text-2xl text-primary-deep">
              SHEield <span className="text-secondary font-bold">AI</span>
            </div>
            <div className="text-[11px] tracking-wide text-muted-foreground">
              Your Safety, Our Priority
            </div>
          </div>
        </Link>
        <h2 className="mt-6 text-3xl font-serif text-primary-deep tracking-tight">
          {resetToken ? "Reset Your Password" : "Forgot Password"}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {resetToken
            ? "Enter your new credentials below to update your password."
            : "Reset your security settings using your email address."}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass-soft py-8 px-6 sm:px-10 rounded-[28px] border border-white/50 shadow-xl"
          style={{
            background: "rgba(255, 255, 255, 0.45)",
            backdropFilter: "blur(20px)",
          }}
        >
          {isSuccess ? (
            <div className="text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-primary-deep">Link Generated</h3>
              <p className="text-sm text-muted-foreground">
                If an account matches your email, a recovery link will be sent to your address.
              </p>
              <div className="pt-4">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#6D2E5B] hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to Log In
                </Link>
              </div>
            </div>
          ) : resetToken ? (
            /* Reset Form Stage 2 */
            <form className="space-y-6" onSubmit={resetForm.handleSubmit(onResetSubmit)}>
              {/* Reset token debug helper banner */}
              <div className="p-3 bg-green-50 rounded-xl text-green-800 text-xs font-medium border border-green-200">
                ✓ Valid recovery token loaded. Enter your new password below.
              </div>

              <div>
                <label className="block text-xs font-semibold text-primary-deep uppercase tracking-wider">
                  New Password
                </label>
                <div className="mt-1 relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                  </span>
                  <input
                    type="password"
                    {...resetForm.register("password")}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300/60 rounded-2xl bg-white/70 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm transition"
                    placeholder="••••••••"
                  />
                  {resetForm.formState.errors.password && (
                    <span className="text-xs text-red-500 mt-1 block">
                      {resetForm.formState.errors.password.message}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-primary-deep uppercase tracking-wider">
                  Confirm Password
                </label>
                <div className="mt-1 relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                  </span>
                  <input
                    type="password"
                    {...resetForm.register("confirmPassword")}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300/60 rounded-2xl bg-white/70 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm transition"
                    placeholder="••••••••"
                  />
                  {resetForm.formState.errors.confirmPassword && (
                    <span className="text-xs text-red-500 mt-1 block">
                      {resetForm.formState.errors.confirmPassword.message}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="relative overflow-hidden group w-full flex justify-center py-3.5 px-4 border border-transparent rounded-full shadow-[0_12px_24px_-10px_rgba(109,46,91,0.4)] text-base font-semibold text-white bg-gradient-to-r from-[#6D2E5B] to-[#C97A72] hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-transform duration-300 hover:scale-[1.01]"
                >
                  {isLoading ? (
                    <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span className="flex items-center gap-2">
                      Update Password <ArrowRight className="h-4 w-4" />
                    </span>
                  )}
                </button>
              </div>
            </form>
          ) : (
            /* Email Request Form Stage 1 */
            <form className="space-y-6" onSubmit={requestForm.handleSubmit(onRequestSubmit)}>
              <div>
                <label className="block text-xs font-semibold text-primary-deep uppercase tracking-wider">
                  Email Address
                </label>
                <div className="mt-1 relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                  </span>
                  <input
                    type="email"
                    {...requestForm.register("email")}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300/60 rounded-2xl bg-white/70 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm transition"
                    placeholder="jane@example.com"
                  />
                  {requestForm.formState.errors.email && (
                    <span className="text-xs text-red-500 mt-1 block">
                      {requestForm.formState.errors.email.message}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="relative overflow-hidden group w-full flex justify-center py-3.5 px-4 border border-transparent rounded-full shadow-[0_12px_24px_-10px_rgba(109,46,91,0.4)] text-base font-semibold text-white bg-gradient-to-r from-[#6D2E5B] to-[#C97A72] hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-transform duration-300 hover:scale-[1.01]"
                >
                  {isLoading ? (
                    <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span className="flex items-center gap-2">
                      Request Reset Link <ArrowRight className="h-4 w-4" />
                    </span>
                  )}
                </button>
              </div>

              <div className="text-center pt-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#6D2E5B] hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to Log In
                </Link>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
