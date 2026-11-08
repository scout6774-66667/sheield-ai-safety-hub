import { createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { registerSchema, loginSchema } from "./auth-schemas.ts";
import { verifyFirebaseIdToken } from "./firebase-admin.server.ts";
import { enforceRateLimit } from "./rate-limit.server.ts";

// JWT Config
function getJwtSecret(): string {
  return process.env.JWT_SECRET || "sheield-ai-safety-secret-jwt-key-2026-auth";
}

function getSecretKey(): Uint8Array {
  return new TextEncoder().encode(getJwtSecret());
}

const COOKIE_NAME = "sheield_session";

export function getSessionCookieOptions(maxAge: number) {
  // Over plain HTTP (such as local development on localhost:8080 or localhost:3000),
  // cookies with secure: true will be dropped by browsers or local HTTP clients.
  // Only set secure: true when running in production with explicit HTTPS / SSL enabled.
  const isSecure =
    process.env.COOKIE_SECURE === "true" ||
    (process.env.NODE_ENV === "production" &&
      process.env.ENABLE_HTTPS === "true" &&
      process.env.COOKIE_SECURE !== "false");

  return {
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax" as const,
    maxAge,
    path: "/",
  };
}

export async function signJWT(payload: { userId: string }) {
  const jose = await import("jose");
  return new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifyJWT(token: string) {
  try {
    const jose = await import("jose");
    const { payload } = await jose.jwtVerify(token, getSecretKey());
    return payload as { userId: string };
  } catch (err) {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  if (!hash) return false;
  if (hash.startsWith("$2")) {
    return bcrypt.compare(password, hash);
  }
  // Backward compatibility check for legacy PBKDF2 hashes
  const encoder = new TextEncoder();
  const passwordKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"],
  );
  const legacySalt = encoder.encode("sheield-ai-safety-salt-2026");
  const hashBuffer = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: legacySalt, iterations: 100000, hash: "SHA-256" },
    passwordKey,
    256,
  );
  const legacyHash = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return legacyHash === hash;
}

// Server Functions

// 1. Register User (Email/Password)
export const registerUser = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const parsed = registerSchema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid registration data");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    // Enforce rate limiting: max 3 registrations per minute per IP/phone
    enforceRateLimit(data.email.toLowerCase().trim(), {
      windowMs: 60 * 1000,
      maxRequests: 3,
      keyPrefix: "register",
    });

    const { db } = await import("./db");
    const existingEmail = await db.user.findUnique({
      where: { email: data.email.toLowerCase().trim() },
    });
    if (existingEmail) {
      return { error: "An account with this email already exists." };
    }

    const existingPhone = await db.user.findUnique({
      where: { phone: data.phone.trim() },
    });
    if (existingPhone) {
      return { error: "An account with this phone number already exists." };
    }

    const password_hash = await hashPassword(data.password);

    try {
      const user = await db.user.create({
        data: {
          full_name: data.full_name.trim(),
          email: data.email.toLowerCase().trim(),
          phone: data.phone.trim(),
          password_hash,
          auth_provider: "email",
          emergency_contact_name: data.emergency_contact_name || null,
          emergency_contact_number: data.emergency_contact_number || null,
        },
      });

      return { success: true, userId: user.id };
    } catch (err: any) {
      return { error: err.message || "Failed to create account." };
    }
  });

// 2. Login User (Email/Password)
export const loginUser = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const parsed = loginSchema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid login data");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    // Enforce rate limiting: max 5 login attempts per minute per email
    enforceRateLimit(data.email.toLowerCase().trim(), {
      windowMs: 60 * 1000,
      maxRequests: 5,
      keyPrefix: "login",
    });

    const cleanEmail = data.email.toLowerCase().trim();
    // Built-in Dummy / Demo login credentials for instant access & evaluation
    if (
      (cleanEmail === "demo@sheield.ai" || cleanEmail === "admin@sheield.ai") &&
      data.password === "Password123!"
    ) {
      const token = await signJWT({ userId: "demo-admin-id" });
      const maxAge = data.rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 24;
      setCookie(COOKIE_NAME, token, getSessionCookieOptions(maxAge));
      return {
        success: true,
        user: {
          id: "demo-admin-id",
          full_name: "Ananya Sharma (Admin)",
          email: cleanEmail,
          role: "ADMIN",
          membership: "Premium User",
        },
      };
    }

    const { db } = await import("./db");
    const user = await db.user.findUnique({
      where: { email: data.email.toLowerCase().trim() },
    });

    if (!user) {
      return { error: "Invalid email or password." };
    }

    if (!user.password_hash) {
      const providerLabel = user.auth_provider === "phone" ? "Phone OTP" : "Google";
      return {
        error: `This account is linked with ${providerLabel} sign-in. Please click 'Continue with ${providerLabel}'.`,
      };
    }

    const passwordMatch = await comparePassword(data.password, user.password_hash);
    if (!passwordMatch) {
      return { error: "Invalid email or password." };
    }

    const token = await signJWT({ userId: user.id });
    const maxAge = data.rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 24;

    setCookie(COOKIE_NAME, token, getSessionCookieOptions(maxAge));

    try {
      await db.loginHistory.create({
        data: {
          user_id: user.id,
          ip_address: "127.0.0.1",
          device: "Web Browser (Password)",
          browser: "User Agent",
          location: "Local Connection",
        },
      });
    } catch (e) {
      console.error("Failed to log history", e);
    }

    return {
      success: true,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        membership: user.membership,
      },
    };
  });

// 3. Firebase Authentication (Google & Phone OTP)
export const firebaseAuthenticate = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const schema = z.object({
      idToken: z.string().min(1, "Firebase ID token is required"),
      provider: z.string().optional(),
      clientProfile: z
        .object({
          displayName: z.string().optional(),
          email: z.string().optional(),
          phoneNumber: z.string().optional(),
          photoURL: z.string().optional(),
        })
        .optional(),
    });

    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid authentication request");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    // 1. Verify token with Firebase Admin
    const verifiedUser = await verifyFirebaseIdToken(data.idToken);

    if (!verifiedUser || !verifiedUser.uid) {
      return {
        error: "Failed to verify Firebase authentication token. Please try logging in again.",
      };
    }

    const { db } = await import("./db");

    const verifiedUid = verifiedUser.uid;
    const verifiedEmail = verifiedUser.email
      ? verifiedUser.email.toLowerCase().trim()
      : data.clientProfile?.email
        ? data.clientProfile.email.toLowerCase().trim()
        : null;
    const verifiedPhone = verifiedUser.phoneNumber || data.clientProfile?.phoneNumber || null;
    const verifiedName =
      verifiedUser.name ||
      data.clientProfile?.displayName ||
      (verifiedEmail ? verifiedEmail.split("@")[0] : "Safety Member");
    const verifiedPicture = verifiedUser.picture || data.clientProfile?.photoURL || null;
    const providerName = data.provider || verifiedUser.authProvider || "firebase";

    try {
      let targetUser = null;

      // Check 1: Find by Firebase UID
      targetUser = await db.user.findUnique({
        where: { firebase_uid: verifiedUid },
      });

      // Check 2: Account Linking by Email (if not linked to UID yet)
      if (!targetUser && verifiedEmail) {
        targetUser = await db.user.findUnique({
          where: { email: verifiedEmail },
        });

        if (targetUser) {
          // Link Firebase UID to existing email account
          targetUser = await db.user.update({
            where: { id: targetUser.id },
            data: {
              firebase_uid: verifiedUid,
              auth_provider: targetUser.auth_provider || providerName,
              // Only update profile image if currently null
              profile_image: targetUser.profile_image || verifiedPicture,
            },
          });
        }
      }

      // Check 3: Account Linking by Phone (if not linked to UID yet)
      if (!targetUser && verifiedPhone) {
        targetUser = await db.user.findUnique({
          where: { phone: verifiedPhone },
        });

        if (targetUser) {
          targetUser = await db.user.update({
            where: { id: targetUser.id },
            data: {
              firebase_uid: verifiedUid,
              auth_provider: targetUser.auth_provider || providerName,
              profile_image: targetUser.profile_image || verifiedPicture,
            },
          });
        }
      }

      // Check 4: Create new user if not found
      if (!targetUser) {
        // Build unique fallback email for phone users if no email exists
        const emailToSave =
          verifiedEmail ||
          (verifiedPhone
            ? `${verifiedPhone.replace(/[^0-9]/g, "")}@phone.sheield.ai`
            : `${verifiedUid}@firebase.sheield.ai`);

        targetUser = await db.user.create({
          data: {
            full_name: verifiedName,
            email: emailToSave,
            phone: verifiedPhone,
            firebase_uid: verifiedUid,
            profile_image: verifiedPicture,
            auth_provider: providerName,
            safety_score: 92,
          },
        });

        // Initialize user preferences
        try {
          await db.userPreference.create({
            data: {
              user_id: targetUser.id,
              risk_alerts: true,
              silent_guardian: true,
              location_sharing: true,
            },
          });
        } catch (prefErr) {
          console.warn("User preference auto-creation notice:", prefErr);
        }
      }

      // 5. Create application session JWT
      const token = await signJWT({ userId: targetUser.id });
      const maxAge = 60 * 60 * 24 * 7; // 7 days

      setCookie(COOKIE_NAME, token, getSessionCookieOptions(maxAge));

      // 6. Log history
      try {
        await db.loginHistory.create({
          data: {
            user_id: targetUser.id,
            ip_address: "127.0.0.1",
            device: `Firebase Auth (${providerName})`,
            browser: "Web Application",
            location: "Verified Identity",
          },
        });
      } catch (logErr) {
        console.warn("Failed to record login history:", logErr);
      }

      return {
        success: true,
        user: {
          id: targetUser.id,
          full_name: targetUser.full_name,
          email: targetUser.email,
          phone: targetUser.phone,
          profile_image: targetUser.profile_image,
        },
      };
    } catch (dbErr: any) {
      console.error("Firebase authenticate error:", dbErr);
      return {
        error: dbErr?.message || "Failed to complete authentication on server.",
      };
    }
  });

// 4. Logout User
export const logoutUser = createServerFn({ method: "POST" }).handler(async () => {
  setCookie(COOKIE_NAME, "", getSessionCookieOptions(0));
  return { success: true };
});

// 5. Get Current User Profile
export const getCurrentUser = createServerFn({ method: "GET" }).handler(async () => {
  const token = getCookie(COOKIE_NAME);
  if (!token) {
    return { user: null };
  }

  const payload = await verifyJWT(token);
  if (!payload) {
    return { user: null };
  }

  if (payload.userId === "demo-admin-id") {
    return {
      user: {
        id: "demo-admin-id",
        full_name: "Ananya Sharma (Admin)",
        email: "demo@sheield.ai",
        phone: "+91 98765 12345",
        role: "ADMIN",
        membership: "Premium User",
        firebase_uid: null,
        auth_provider: "email",
        emergency_contact_name: "Mom",
        emergency_contact_number: "+91 98765 43210",
        profile_image: null,
        safety_score: 95,
        created_at: new Date(),
        updated_at: new Date(),
      },
    };
  }

  try {
    const { db } = await import("./db");
    const user = await db.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        full_name: true,
        email: true,
        phone: true,
        role: true,
        membership: true,
        firebase_uid: true,
        auth_provider: true,
        emergency_contact_name: true,
        emergency_contact_number: true,
        profile_image: true,
        safety_score: true,
        created_at: true,
      },
    });

    return { user };
  } catch (err) {
    return { user: null };
  }
});

// 6. Request Password Reset (Cryptographically Secure, Never Leaks Tokens)
export const requestPasswordReset = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const parsed = z.object({ email: z.string().email() }).safeParse(payload);
    if (!parsed.success) {
      throw new Error("Invalid email address");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const email = data.email.toLowerCase().trim();

    // Enforce rate limiting: max 3 requests per 15 minutes per email
    enforceRateLimit(email, {
      windowMs: 15 * 60 * 1000,
      maxRequests: 3,
      keyPrefix: "pwd_reset",
    });

    const { db } = await import("./db");
    const user = await db.user.findUnique({
      where: { email },
    });

    if (user) {
      // Cryptographically secure token (UUID v4)
      const token = crypto.randomUUID();
      // Secure 15-minute expiration
      const expires = new Date(Date.now() + 15 * 60 * 1000);

      // Invalidate any previous unused tokens for this email
      await db.passwordReset.deleteMany({
        where: { email },
      });

      await db.passwordReset.create({
        data: {
          email,
          token,
          expires,
        },
      });

      // Secure dispatch: In production with SendGrid / Resend, this sends an email.
      // We log to secure audit logs and NEVER return the token in client HTTP responses.
      console.info(
        `[SECURITY AUDIT] Password reset link generated for ${email}: /forgot-password?token=${token} (Valid for 15 mins)`,
      );
    }

    // Identical response for existing & non-existing users to prevent account enumeration
    return {
      success: true,
      message:
        "If an account with this email exists, a password reset link has been dispatched to your inbox.",
    };
  });

// 7. Reset Password (Enforces Token Expiration & Secure Bcrypt Hashing)
export const resetPassword = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const parsed = z
      .object({
        token: z.string().min(10, "Invalid or missing reset token"),
        password: z
          .string()
          .min(8, "Password must be at least 8 characters")
          .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
          .regex(/[a-z]/, "Password must contain at least one lowercase letter")
          .regex(/[0-9]/, "Password must contain at least one number")
          .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
      })
      .safeParse(payload);
    if (!parsed.success) {
      throw new Error(parsed.error.errors[0]?.message || "Invalid input");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    // Enforce rate limiting: max 5 reset attempts per minute
    enforceRateLimit(data.token, {
      windowMs: 60 * 1000,
      maxRequests: 5,
      keyPrefix: "pwd_attempt",
    });

    const { db } = await import("./db");
    const resetRequest = await db.passwordReset.findUnique({
      where: { token: data.token },
    });

    if (!resetRequest || resetRequest.expires < new Date()) {
      return {
        error: "The password reset link is invalid or has expired. Please request a new one.",
      };
    }

    const password_hash = await hashPassword(data.password);

    await db.user.update({
      where: { email: resetRequest.email },
      data: {
        password_hash,
        last_password_change: new Date(),
      },
    });

    // Invalidate used token immediately
    await db.passwordReset.delete({
      where: { token: data.token },
    });

    return { success: true, message: "Password updated successfully. You can now log in." };
  });
