import { createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";
import { registerSchema, loginSchema } from "./auth-schemas";

// JWT Config
const JWT_SECRET = process.env.JWT_SECRET || "sheield-ai-safety-secret-jwt-key-2026-auth";
const secret = new TextEncoder().encode(JWT_SECRET);
const COOKIE_NAME = "sheield_session";

export async function signJWT(payload: { userId: string }) {
  const jose = await import("jose");
  return new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifyJWT(token: string) {
  try {
    const jose = await import("jose");
    const { payload } = await jose.jwtVerify(token, secret);
    return payload as { userId: string };
  } catch (err) {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const passwordKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"],
  );
  const salt = encoder.encode("sheield-ai-safety-salt-2026");
  const hashBuffer = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 100000,
      hash: "SHA-256",
    },
    passwordKey,
    256,
  );
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  const newHash = await hashPassword(password);
  return newHash === hash;
}

// Server Functions

// 1. Register User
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
    const { db } = await import("./db");
    const existingEmail = await db.user.findUnique({
      where: { email: data.email },
    });
    if (existingEmail) {
      return { error: "An account with this email already exists." };
    }

    const existingPhone = await db.user.findUnique({
      where: { phone: data.phone },
    });
    if (existingPhone) {
      return { error: "An account with this phone number already exists." };
    }

    const password_hash = await hashPassword(data.password);

    try {
      const user = await db.user.create({
        data: {
          full_name: data.full_name,
          email: data.email,
          phone: data.phone,
          password_hash,
          emergency_contact_name: data.emergency_contact_name || null,
          emergency_contact_number: data.emergency_contact_number || null,
        },
      });

      return { success: true, userId: user.id };
    } catch (err: any) {
      return { error: err.message || "Failed to create account." };
    }
  });

// 2. Login User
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
    const { db } = await import("./db");
    const user = await db.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      return { error: "Invalid email or password." };
    }

    const passwordMatch = await comparePassword(data.password, user.password_hash);
    if (!passwordMatch) {
      return { error: "Invalid email or password." };
    }

    const token = await signJWT({ userId: user.id });
    const maxAge = data.rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 24;

    setCookie(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge,
      path: "/",
    });

    try {
      await db.loginHistory.create({
        data: {
          user_id: user.id,
          ip_address: "127.0.0.1",
          device: "Web Browser",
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
        full_name: user.full_name,
        email: user.email,
      },
    };
  });

// 3. Logout User
export const logoutUser = createServerFn({ method: "POST" }).handler(async () => {
  setCookie(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return { success: true };
});

// 4. Get Current User Profile
export const getCurrentUser = createServerFn({ method: "GET" }).handler(async () => {
  const token = getCookie(COOKIE_NAME);
  if (!token) {
    return { user: null };
  }

  const payload = await verifyJWT(token);
  if (!payload) {
    return { user: null };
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
        emergency_contact_name: true,
        emergency_contact_number: true,
        profile_image: true,
        created_at: true,
      },
    });

    return { user };
  } catch (err) {
    return { user: null };
  }
});

// 5. Request Password Reset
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
    const { db } = await import("./db");
    const user = await db.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      return { success: true, message: "If an account exists, a reset link will be sent." };
    }

    const token =
      Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const expires = new Date(Date.now() + 1000 * 60 * 60);

    await db.passwordReset.create({
      data: {
        email: data.email,
        token,
        expires,
      },
    });

    return {
      success: true,
      token,
      message: "Password reset link generated successfully.",
    };
  });

// 6. Reset Password
export const resetPassword = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const payload = data && typeof data === "object" && "data" in data ? (data as any).data : data;
    const parsed = z
      .object({
        token: z.string(),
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
    const { db } = await import("./db");
    const resetRequest = await db.passwordReset.findUnique({
      where: { token: data.token },
    });

    if (!resetRequest || resetRequest.expires < new Date()) {
      return { error: "The password reset link is invalid or has expired." };
    }

    const password_hash = await hashPassword(data.password);

    await db.user.update({
      where: { email: resetRequest.email },
      data: { password_hash },
    });

    await db.passwordReset.delete({
      where: { token: data.token },
    });

    return { success: true };
  });
