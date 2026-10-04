import { useState, useEffect, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import {
  Phone,
  Shield,
  ArrowRight,
  RefreshCw,
  Edit2,
  AlertCircle,
  CheckCircle2,
  Lock,
} from "lucide-react";
import {
  setupRecaptchaVerifier,
  sendPhoneOtp,
  verifyPhoneOtp,
  mapFirebaseAuthError,
} from "@/lib/firebase";
import { firebaseAuthenticate } from "@/lib/auth.server";
import type { ConfirmationResult, RecaptchaVerifier } from "firebase/auth";

interface PhoneAuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const COUNTRY_CODES = [
  { code: "+91", country: "India", flag: "🇮🇳" },
  { code: "+1", country: "USA / Canada", flag: "🇺🇸" },
  { code: "+44", country: "United Kingdom", flag: "🇬🇧" },
  { code: "+971", country: "UAE", flag: "🇦🇪" },
  { code: "+61", country: "Australia", flag: "🇦🇺" },
  { code: "+65", country: "Singapore", flag: "🇸🇬" },
  { code: "+49", country: "Germany", flag: "🇩🇪" },
];

export function PhoneAuthDialog({ open, onOpenChange, onSuccess }: PhoneAuthDialogProps) {
  const navigate = useNavigate();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [countryCode, setCountryCode] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resendTimer, setResendTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const confirmationResultRef = useRef<ConfirmationResult | null>(null);
  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);
  const recaptchaContainerId = "sheield-phone-recaptcha";

  // Countdown timer for Resend OTP
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (step === "otp" && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [step, resendTimer]);

  // Reset dialog state when closed
  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setStep("phone");
      setPhoneNumber("");
      setOtp("");
      setErrorMessage(null);
      setIsLoading(false);
    }
    onOpenChange(newOpen);
  };

  // Format phone number string into E.164 standard (+919876543210)
  const getFullPhoneNumber = () => {
    const cleaned = phoneNumber.replace(/[^0-9]/g, "");
    return `${countryCode}${cleaned}`;
  };

  // 1. Send OTP Step
  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);

    const cleanedDigits = phoneNumber.replace(/[^0-9]/g, "");
    if (cleanedDigits.length < 8) {
      setErrorMessage("Please enter a valid phone number.");
      return;
    }

    const fullPhone = getFullPhoneNumber();
    setIsLoading(true);

    try {
      // Initialize reCAPTCHA verifier
      const verifier = setupRecaptchaVerifier(recaptchaContainerId, {
        size: "invisible",
        callback: () => {
          // reCAPTCHA solved
        },
        "expired-callback": () => {
          setErrorMessage("reCAPTCHA session expired. Please try sending OTP again.");
        },
      });
      recaptchaVerifierRef.current = verifier;

      // Send OTP via Firebase Auth
      const confirmation = await sendPhoneOtp(fullPhone, verifier);
      confirmationResultRef.current = confirmation;

      toast.success(`Verification code sent to ${fullPhone}`);
      setStep("otp");
      setResendTimer(60);
      setCanResend(false);
    } catch (error: any) {
      console.error("Firebase sendPhoneOtp error:", error);
      const friendlyMsg = mapFirebaseAuthError(error);
      setErrorMessage(friendlyMsg);
      toast.error(friendlyMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Resend OTP
  const handleResendOtp = async () => {
    if (!canResend || isLoading) return;
    setErrorMessage(null);
    setOtp("");
    setIsLoading(true);

    try {
      const fullPhone = getFullPhoneNumber();
      const verifier = setupRecaptchaVerifier(recaptchaContainerId, {
        size: "invisible",
      });
      recaptchaVerifierRef.current = verifier;

      const confirmation = await sendPhoneOtp(fullPhone, verifier);
      confirmationResultRef.current = confirmation;

      toast.success(`New verification code sent to ${fullPhone}`);
      setResendTimer(60);
      setCanResend(false);
    } catch (error: any) {
      const friendlyMsg = mapFirebaseAuthError(error);
      setErrorMessage(friendlyMsg);
      toast.error(friendlyMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Verify OTP Step
  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (otp.length !== 6) {
      setErrorMessage("Please enter the complete 6-digit verification code.");
      return;
    }

    if (!confirmationResultRef.current) {
      setErrorMessage("Session expired. Please request a new OTP code.");
      setStep("phone");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      // Verify OTP with Firebase
      const { user, idToken } = await verifyPhoneOtp(confirmationResultRef.current, otp);

      // Authenticate with SHEield AI Backend & obtain application session JWT
      const backendRes = await firebaseAuthenticate({
        data: {
          idToken,
          provider: "phone",
          clientProfile: {
            phoneNumber: user.phoneNumber || getFullPhoneNumber(),
          },
        },
      });

      if (backendRes.error) {
        setErrorMessage(backendRes.error);
        toast.error(backendRes.error);
        setIsLoading(false);
        return;
      }

      toast.success("Phone Verified Successfully! Welcome to SHEield AI.");
      handleOpenChange(false);

      if (onSuccess) {
        onSuccess();
      } else {
        setTimeout(() => {
          navigate({ to: "/dashboard" });
        }, 800);
      }
    } catch (error: any) {
      console.error("Firebase verifyPhoneOtp error:", error);
      const friendlyMsg = mapFirebaseAuthError(error);
      setErrorMessage(friendlyMsg);
      toast.error(friendlyMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md bg-[#FFF9F6]/95 backdrop-blur-2xl border-white/60 rounded-[28px] shadow-2xl p-6 sm:p-8">
        <DialogHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#6D2E5B] to-[#C97A72] text-white shadow-md">
            <Phone className="h-6 w-6" />
          </div>
          <DialogTitle className="text-2xl font-serif text-primary-deep tracking-tight">
            {step === "phone" ? "Continue with Phone" : "Verify Phone Number"}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {step === "phone"
              ? "We'll send a 6-digit secure verification code (OTP) via SMS to verify your identity."
              : `Enter the 6-digit code sent to ${getFullPhoneNumber()}`}
          </DialogDescription>
        </DialogHeader>

        {/* Error Alert Box */}
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-start gap-2.5 p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 text-xs font-medium"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">{errorMessage}</div>
          </motion.div>
        )}

        {/* Invisible reCAPTCHA anchor */}
        <div id={recaptchaContainerId} className="flex justify-center" />

        <AnimatePresence mode="wait">
          {step === "phone" ? (
            <motion.form
              key="phone-step"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleSendOtp}
              className="space-y-5 mt-2"
            >
              <div>
                <label className="block text-xs font-semibold text-primary-deep uppercase tracking-wider mb-2">
                  Phone Number
                </label>
                <div className="flex gap-2">
                  {/* Country Code Select */}
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-28 px-2.5 py-3 border border-gray-300/60 rounded-2xl bg-white/80 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm font-semibold text-primary-deep transition"
                  >
                    {COUNTRY_CODES.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.flag} {item.code}
                      </option>
                    ))}
                  </select>

                  {/* Phone Input */}
                  <div className="relative flex-1">
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="98765 43210"
                      autoFocus
                      className="block w-full px-4 py-3 border border-gray-300/60 rounded-2xl bg-white/80 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm tracking-wide transition font-medium"
                    />
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground mt-2 flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-secondary" />
                  Secured by Firebase Phone Authentication with reCAPTCHA
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading || !phoneNumber.trim()}
                className="w-full flex justify-center items-center gap-2 py-3.5 px-4 rounded-full shadow-[0_10px_20px_-8px_rgba(109,46,91,0.4)] text-sm font-semibold text-white bg-gradient-to-r from-[#6D2E5B] to-[#C97A72] hover:opacity-95 disabled:opacity-50 transition-all duration-300 hover:scale-[1.01]"
              >
                {isLoading ? (
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Send Verification Code</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </motion.form>
          ) : (
            <motion.form
              key="otp-step"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              onSubmit={handleVerifyOtp}
              className="space-y-5 mt-2"
            >
              {/* Phone target header with Edit Button */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-white/60 border border-white/80 text-xs">
                <span className="font-semibold text-primary-deep flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-secondary" />
                  {getFullPhoneNumber()}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setStep("phone");
                    setErrorMessage(null);
                  }}
                  className="text-secondary hover:text-primary-deep font-semibold flex items-center gap-1 transition"
                >
                  <Edit2 className="h-3 w-3" /> Change
                </button>
              </div>

              {/* 6-digit OTP Box */}
              <div className="flex flex-col items-center justify-center py-2">
                <label className="block text-xs font-semibold text-primary-deep uppercase tracking-wider mb-3">
                  Verification Code
                </label>
                <InputOTP
                  maxLength={6}
                  value={otp}
                  onChange={(val) => setOtp(val)}
                  autoFocus
                >
                  <InputOTPGroup className="gap-2 sm:gap-2.5">
                    <InputOTPSlot
                      index={0}
                      className="h-12 w-10 sm:w-11 text-lg font-bold rounded-xl border border-gray-300/80 bg-white/90 focus:border-primary"
                    />
                    <InputOTPSlot
                      index={1}
                      className="h-12 w-10 sm:w-11 text-lg font-bold rounded-xl border border-gray-300/80 bg-white/90 focus:border-primary"
                    />
                    <InputOTPSlot
                      index={2}
                      className="h-12 w-10 sm:w-11 text-lg font-bold rounded-xl border border-gray-300/80 bg-white/90 focus:border-primary"
                    />
                    <InputOTPSlot
                      index={3}
                      className="h-12 w-10 sm:w-11 text-lg font-bold rounded-xl border border-gray-300/80 bg-white/90 focus:border-primary"
                    />
                    <InputOTPSlot
                      index={4}
                      className="h-12 w-10 sm:w-11 text-lg font-bold rounded-xl border border-gray-300/80 bg-white/90 focus:border-primary"
                    />
                    <InputOTPSlot
                      index={5}
                      className="h-12 w-10 sm:w-11 text-lg font-bold rounded-xl border border-gray-300/80 bg-white/90 focus:border-primary"
                    />
                  </InputOTPGroup>
                </InputOTP>
              </div>

              {/* Resend Action */}
              <div className="flex items-center justify-between text-xs px-1">
                <span className="text-muted-foreground">Didn't receive code?</span>
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isLoading}
                    className="font-semibold text-secondary hover:underline flex items-center gap-1"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Resend OTP
                  </button>
                ) : (
                  <span className="text-muted-foreground font-medium">
                    Resend in <span className="font-bold text-primary-deep">{resendTimer}s</span>
                  </span>
                )}
              </div>

              {/* Verify & Continue Button */}
              <button
                type="submit"
                disabled={isLoading || otp.length !== 6}
                className="w-full flex justify-center items-center gap-2 py-3.5 px-4 rounded-full shadow-[0_10px_20px_-8px_rgba(109,46,91,0.4)] text-sm font-semibold text-white bg-gradient-to-r from-[#6D2E5B] to-[#C97A72] hover:opacity-95 disabled:opacity-50 transition-all duration-300 hover:scale-[1.01]"
              >
                {isLoading ? (
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Verify & Continue</span>
                  </>
                )}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
