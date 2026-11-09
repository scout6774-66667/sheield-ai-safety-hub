import { createFileRoute, Link, useNavigate, redirect } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { Mail, Lock, Eye, EyeOff, ShieldCheck, ArrowLeft, Loader2 } from "lucide-react";
import { useState } from "react";
import logoImg from "@/assets/logo.png";
import { loginAdmin, getCurrentAdminUser } from "@/lib/admin.server";
import { validateLocalRedirectPath } from "@/lib/auth-navigation";

const adminLoginSearchSchema = z.object({
  redirect: z.string().optional(),
  returnTo: z.string().optional(),
});

export type AdminLoginSearch = z.infer<typeof adminLoginSearchSchema>;

export const Route = createFileRoute("/admin/login")({
  validateSearch: (search: Record<string, unknown>): AdminLoginSearch => {
    return {
      redirect: typeof search.redirect === "string" ? search.redirect : undefined,
      returnTo: typeof search.returnTo === "string" ? search.returnTo : undefined,
    };
  },
  beforeLoad: async () => {
    const adminAuth = await getCurrentAdminUser();
    if (adminAuth?.user) {
      throw redirect({ to: "/admin" });
    }
  },
  component: AdminLoginPage,
});

const adminLoginFormSchema = z.object({
  email: z.string().email("Please enter a valid administrator email address"),
  password: z.string().min(1, "Password is required"),
});

type AdminLoginFormInput = z.infer<typeof adminLoginFormSchema>;

function AdminLoginPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const rawTarget = search.redirect || search.returnTo;
  // Strictly validate return destination: must be an internal /admin destination
  let targetDestination = validateLocalRedirectPath(rawTarget, "/admin");
  if (!targetDestination.startsWith("/admin")) {
    targetDestination = "/admin";
  }

  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminLoginFormInput>({
    resolver: zodResolver(adminLoginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: AdminLoginFormInput) => {
    setIsLoading(true);
    try {
      const res = await loginAdmin({ data });
      if (res.error) {
        toast.error(res.error);
        setIsLoading(false);
      } else {
        toast.success("Administrator authentication verified. Access granted.");
        setTimeout(() => {
          navigate({ to: targetDestination });
        }, 600);
      }
    } catch (err: any) {
      toast.error(err.message || "Invalid administrator credentials.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9F6] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      {/* Background Ambience Blobs */}
      <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[#6D2E5B]/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full bg-rose-500/10 blur-[140px] pointer-events-none" />

      {/* Header & Logo */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center px-4">
        <Link
          to="/"
          className="inline-flex items-center gap-3 mx-auto"
          aria-label="SHEield AI Home"
        >
          <img src={logoImg} alt="SHEield AI Logo" className="h-12 w-12 object-contain" />
          <div className="leading-tight text-left">
            <div className="font-display text-2xl text-primary-deep font-bold tracking-tight">
              SHEield <span className="text-[#6D2E5B] font-extrabold">AI</span>
            </div>
            <div className="text-[11px] tracking-wide text-muted-foreground uppercase font-semibold">
              Institutional Console
            </div>
          </div>
        </Link>
        <h1 className="mt-6 text-3xl font-serif text-primary-deep tracking-tight font-bold">
          SHEield AI Admin Portal
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">Sign in to manage the platform</p>
      </div>

      {/* Login Card */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="glass-soft py-8 px-6 sm:px-10 rounded-[28px] border border-white/60 shadow-xl"
          style={{
            background: "rgba(255, 255, 255, 0.65)",
            backdropFilter: "blur(20px)",
          }}
        >
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
            {/* Email Field */}
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-primary-deep uppercase tracking-wider"
              >
                Administrator Email
              </label>
              <div className="mt-1 relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </span>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  autoFocus
                  {...register("email")}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300/70 rounded-2xl bg-white/80 focus:outline-none focus:ring-2 focus:ring-[#6D2E5B] focus:border-transparent text-sm transition"
                  placeholder="admin@sheield.ai"
                  aria-invalid={errors.email ? "true" : "false"}
                  aria-describedby={errors.email ? "admin-email-error" : undefined}
                />
              </div>
              {errors.email && (
                <span id="admin-email-error" className="text-xs text-red-600 mt-1 block">
                  {errors.email.message}
                </span>
              )}
            </div>

            {/* Password Field with Show/Hide Control */}
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-primary-deep uppercase tracking-wider"
              >
                Password
              </label>
              <div className="mt-1 relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </span>
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  {...register("password")}
                  className="block w-full pl-10 pr-10 py-3 border border-gray-300/70 rounded-2xl bg-white/80 focus:outline-none focus:ring-2 focus:ring-[#6D2E5B] focus:border-transparent text-sm transition"
                  placeholder="••••••••••••"
                  aria-invalid={errors.password ? "true" : "false"}
                  aria-describedby={errors.password ? "admin-password-error" : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted-foreground hover:text-gray-700 cursor-pointer transition focus:outline-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <span id="admin-password-error" className="text-xs text-red-600 mt-1 block">
                  {errors.password.message}
                </span>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-2xl shadow-md text-sm font-bold text-white bg-[#6D2E5B] hover:bg-[#582449] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#6D2E5B] transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Verifying Administrator Access...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Sign in to Admin Portal</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Navigation Links */}
          <div className="mt-6 border-t border-gray-200/60 pt-4 flex items-center justify-between text-xs text-muted-foreground">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 font-semibold text-[#6D2E5B] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to User Login</span>
            </Link>
            <Link to="/" className="hover:underline">
              SHEield AI Home
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
