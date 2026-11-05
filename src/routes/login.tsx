import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { loginSchema } from "@/lib/auth-schemas";
import { loginUser } from "@/lib/auth.server";
import { Shield, Mail, Lock, ArrowRight } from "lucide-react";
import { useState } from "react";
import logoImg from "@/assets/logo.png";
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

type LoginInput = typeof loginSchema._input;

function LoginPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    try {
      const res = await loginUser({ data });
      if (res.error) {
        toast.error(res.error);
        setIsLoading(false);
      } else {
        toast.success("Welcome Back! Redirecting...");
        setTimeout(() => {
          navigate({ to: "/dashboard" });
        }, 1200);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to log in.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9F6] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Blobs */}
      <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full bg-primary/10 blur-[130px] pointer-events-none" />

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
        <h2 className="mt-6 text-3xl font-serif text-primary-deep tracking-tight">Welcome Back</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter your credentials to access your safety dashboard.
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
          {/* Demo Account Quick Fill Card */}
          <div className="mb-6 p-4 rounded-2xl bg-white/80 border border-[#6D2E5B]/15 shadow-xs text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#6D2E5B] flex items-center gap-1.5">
                <Shield className="h-4 w-4" /> Dummy / Demo Account
              </span>
              <button
                type="button"
                onClick={() => {
                  setValue("email", "demo@sheield.ai");
                  setValue("password", "Password123!");
                  toast.success("Demo credentials filled! Click Sign In.");
                }}
                className="px-2.5 py-1 bg-[#6D2E5B] text-white text-[10px] font-bold rounded-lg hover:bg-[#582449] transition cursor-pointer"
              >
                Auto-Fill
              </button>
            </div>
            <div className="text-[11px] text-gray-600 font-mono space-y-0.5">
              <div><strong>Email:</strong> demo@sheield.ai</div>
              <div><strong>Password:</strong> Password123!</div>
            </div>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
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
                  {...register("email")}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300/60 rounded-2xl bg-white/70 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm transition"
                  placeholder="jane@example.com"
                />
                {errors.email && (
                  <span className="text-xs text-red-500 mt-1 block">{errors.email.message}</span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-primary-deep uppercase tracking-wider">
                Password
              </label>
              <div className="mt-1 relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-muted-foreground" />
                </span>
                <input
                  type="password"
                  {...register("password")}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300/60 rounded-2xl bg-white/70 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm transition"
                  placeholder="••••••••"
                />
                {errors.password && (
                  <span className="text-xs text-red-500 mt-1 block">{errors.password.message}</span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="rememberMe"
                  type="checkbox"
                  {...register("rememberMe")}
                  className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                />
                <label
                  htmlFor="rememberMe"
                  className="ml-2 block text-sm text-gray-700 font-medium"
                >
                  Remember Me
                </label>
              </div>

              <div className="text-sm">
                <Link
                  to="/forgot-password"
                  className="font-semibold text-[#6D2E5B] hover:underline"
                >
                  Forgot Password?
                </Link>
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
                    Sign In <ArrowRight className="h-4 w-4" />
                  </span>
                )}
              </button>
            </div>
          </form>

          {/* Social Auth Providers (Google & Phone) */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300/60" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#FFF9F6]/90 px-3 font-semibold text-muted-foreground tracking-wider">
                  OR
                </span>
              </div>
            </div>

            <div className="mt-6">
              <SocialAuthButtons />
            </div>
          </div>

          <div className="mt-6 text-center">
            <span className="text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link to="/signup" className="font-semibold text-[#6D2E5B] hover:underline">
                Create Account
              </Link>
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
