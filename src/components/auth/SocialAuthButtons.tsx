import { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Phone, Shield } from "lucide-react";
import { signInWithGoogle, checkRedirectResult, mapFirebaseAuthError } from "@/lib/firebase";
import { firebaseAuthenticate } from "@/lib/auth.server";
import { PhoneAuthDialog } from "./PhoneAuthDialog";

interface SocialAuthButtonsProps {
  onSuccess?: () => void;
}

export function SocialAuthButtons({ onSuccess }: SocialAuthButtonsProps) {
  const navigate = useNavigate();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [phoneDialogOpen, setPhoneDialogOpen] = useState(false);

  // Check if user returned from Google redirect authentication (on mobile)
  useEffect(() => {
    let mounted = true;
    async function checkRedirect() {
      try {
        const { credential, idToken } = await checkRedirectResult();
        if (credential && idToken && mounted) {
          setIsGoogleLoading(true);
          const backendRes = await firebaseAuthenticate({
            data: {
              idToken,
              provider: "google.com",
              clientProfile: {
                displayName: credential.user.displayName || undefined,
                email: credential.user.email || undefined,
                photoURL: credential.user.photoURL || undefined,
              },
            },
          });

          if (backendRes.error) {
            console.warn("[SocialAuth] Google redirect authentication failed:", backendRes.error);
            try {
              const { getFirebaseAuth } = await import("@/lib/firebase");
              const { signOut } = await import("firebase/auth");
              await signOut(getFirebaseAuth());
            } catch {
              // Ignore cleanup errors
            }
            toast.error(backendRes.error);
          } else {
            toast.success("Welcome to SHEield AI!");
            if (onSuccess) {
              onSuccess();
            } else {
              navigate({ to: "/dashboard" });
            }
          }
        }
      } catch (err: any) {
        console.error("Redirect result check error:", err);
      } finally {
        if (mounted) setIsGoogleLoading(false);
      }
    }

    checkRedirect();
    return () => {
      mounted = false;
    };
  }, [navigate, onSuccess]);

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      const result = await signInWithGoogle();
      if (result.isRedirect) {
        // Browser is redirecting to Google
        return;
      }

      if (result.idToken && result.credential) {
        const { user } = result.credential;
        const backendRes = await firebaseAuthenticate({
          data: {
            idToken: result.idToken,
            provider: "google.com",
            clientProfile: {
              displayName: user.displayName || undefined,
              email: user.email || undefined,
              photoURL: user.photoURL || undefined,
            },
          },
        });

        if (backendRes.error) {
          toast.error(backendRes.error);
          setIsGoogleLoading(false);
          return;
        }

        toast.success("Signed in with Google! Redirecting...");
        if (onSuccess) {
          onSuccess();
        } else {
          setTimeout(() => {
            navigate({ to: "/dashboard" });
          }, 800);
        }
      }
    } catch (error: any) {
      console.error("Google sign-in error:", error);
      const friendlyMsg = mapFirebaseAuthError(error);
      if (error?.code !== "auth/popup-closed-by-user") {
        toast.error(friendlyMsg);
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <>
      <div className="space-y-3">
        {/* Continue with Google */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isGoogleLoading}
          className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-2xl border border-gray-300/80 bg-white/90 hover:bg-white text-sm font-semibold text-gray-700 shadow-sm transition-all duration-200 hover:shadow hover:border-gray-400/80 focus:outline-none focus:ring-2 focus:ring-primary/20 active:scale-[0.99] disabled:opacity-60"
        >
          {isGoogleLoading ? (
            <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>
          )}
          <span>Continue with Google</span>
        </button>

        {/* Continue with Phone */}
        <button
          type="button"
          onClick={() => setPhoneDialogOpen(true)}
          disabled={isGoogleLoading}
          className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-2xl border border-gray-300/80 bg-white/90 hover:bg-white text-sm font-semibold text-gray-700 shadow-sm transition-all duration-200 hover:shadow hover:border-gray-400/80 focus:outline-none focus:ring-2 focus:ring-primary/20 active:scale-[0.99] disabled:opacity-60"
        >
          <Phone className="h-4 w-4 text-[#6D2E5B]" />
          <span>Continue with Phone</span>
        </button>
      </div>

      {/* Phone Auth Modal */}
      <PhoneAuthDialog
        open={phoneDialogOpen}
        onOpenChange={setPhoneDialogOpen}
        onSuccess={onSuccess}
      />
    </>
  );
}
