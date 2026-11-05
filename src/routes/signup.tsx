import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { registerSchema } from "@/lib/auth-schemas";
import { registerUser } from "@/lib/auth.server";
import { Shield, Sparkles, User, Mail, Phone, Lock, Heart, ArrowRight } from "lucide-react";
import { useState } from "react";
import logoImg from "@/assets/logo.png";
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons";

export const Route = createFileRoute("/signup")({
  component: SignUpPage,
});

type SignUpInput = typeof registerSchema._input;

function SignUpPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignUpInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      full_name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      emergency_contact_name: "",
      emergency_contact_number: "",
      agree: false,
    },
  });

  const passwordVal = watch("password") || "";

  // Password Requirements State
  const requirements = [
    { label: "Minimum 8 characters", test: passwordVal.length >= 8 },
    { label: "At least one uppercase letter", test: /[A-Z]/.test(passwordVal) },
    { label: "At least one lowercase letter", test: /[a-z]/.test(passwordVal) },
    { label: "At least one number", test: /[0-9]/.test(passwordVal) },
    { label: "At least one special character", test: /[^A-Za-z0-9]/.test(passwordVal) },
  ];

  const onSubmit = async (data: SignUpInput) => {
    setIsLoading(true);
    try {
      const res = await registerUser({ data });
      if (res.error) {
        toast.error(res.error);
        setIsLoading(false);
      } else {
        toast.success("Account Created Successfully! Redirecting to Login...");
        setTimeout(() => {
          navigate({ to: "/login" });
        }, 1800);
      }
    } catch (err: any) {
      toast.error(err.message || "Something went wrong.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9F6] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Blobs */}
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
          Join the Safety Mission
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Create an account to activate your intelligent safety companion.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl relative z-10 px-4">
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
          {/* Social Auth Providers (Google & Phone) */}
          <div className="mb-6">
            <SocialAuthButtons />

            <div className="relative mt-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300/60" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#FFF9F6]/90 px-3 font-semibold text-muted-foreground tracking-wider">
                  OR REGISTER WITH EMAIL
                </span>
              </div>
            </div>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {/* Primary Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-primary-deep uppercase tracking-wider">
                  Full Name
                </label>
                <div className="mt-1 relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </span>
                  <input
                    type="text"
                    {...register("full_name")}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300/60 rounded-2xl bg-white/70 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm transition"
                    placeholder="Jane Doe"
                  />
                  {errors.full_name && (
                    <span className="text-xs text-red-500 mt-1 block">
                      {errors.full_name.message}
                    </span>
                  )}
                </div>
              </div>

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
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-semibold text-primary-deep uppercase tracking-wider">
                  Phone Number
                </label>
                <div className="mt-1 relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                  </span>
                  <input
                    type="tel"
                    {...register("phone")}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300/60 rounded-2xl bg-white/70 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm transition"
                    placeholder="1234567890"
                  />
                  {errors.phone && (
                    <span className="text-xs text-red-500 mt-1 block">{errors.phone.message}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Passwords */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                    <span className="text-xs text-red-500 mt-1 block">
                      {errors.password.message}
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
                    {...register("confirmPassword")}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300/60 rounded-2xl bg-white/70 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm transition"
                    placeholder="••••••••"
                  />
                  {errors.confirmPassword && (
                    <span className="text-xs text-red-500 mt-1 block">
                      {errors.confirmPassword.message}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Password Validation Requirements Check list */}
            {passwordVal && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="p-3 bg-white/40 rounded-xl border border-white/60 text-xs space-y-1.5"
              >
                <span className="font-semibold text-primary-deep block">
                  Password requirements:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1">
                  {requirements.map((req) => (
                    <div key={req.label} className="flex items-center gap-1.5">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${req.test ? "bg-green-500" : "bg-red-400"}`}
                      />
                      <span
                        className={
                          req.test ? "text-green-700/90 font-medium" : "text-muted-foreground"
                        }
                      >
                        {req.label}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Optional Emergency Contacts */}
            <div className="p-4 bg-[#6D2E5B]/5 rounded-2xl border border-[#6D2E5B]/10 space-y-4">
              <span className="flex items-center gap-2 text-xs font-bold text-primary-deep uppercase tracking-wider">
                <Heart className="h-4 w-4 text-secondary" /> Emergency Contact (Optional)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Contact Name
                  </label>
                  <input
                    type="text"
                    {...register("emergency_contact_name")}
                    className="block w-full mt-1 px-3 py-2 border border-gray-300/60 rounded-xl bg-white/70 focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-sm transition"
                    placeholder="Contact Name"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Contact Number
                  </label>
                  <input
                    type="tel"
                    {...register("emergency_contact_number")}
                    className="block w-full mt-1 px-3 py-2 border border-gray-300/60 rounded-xl bg-white/70 focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent text-sm transition"
                    placeholder="Contact Number"
                  />
                </div>
              </div>
            </div>

            {/* Terms checkbox */}
            <div className="flex items-start">
              <div className="flex items-center h-5">
                <input
                  id="agree"
                  type="checkbox"
                  {...register("agree")}
                  className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                />
              </div>
              <div className="ml-3 text-sm">
                <label htmlFor="agree" className="font-medium text-gray-700">
                  I agree to the{" "}
                  <a href="#" className="font-semibold text-[#6D2E5B] hover:underline">
                    Terms
                  </a>{" "}
                  &{" "}
                  <a href="#" className="font-semibold text-[#6D2E5B] hover:underline">
                    Privacy Policy
                  </a>
                </label>
                {errors.agree && (
                  <span className="text-xs text-red-500 mt-1 block">{errors.agree.message}</span>
                )}
              </div>
            </div>

            {/* Submit Button */}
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
                    Create Account <ArrowRight className="h-4 w-4" />
                  </span>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <span className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-[#6D2E5B] hover:underline">
                Log In
              </Link>
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
