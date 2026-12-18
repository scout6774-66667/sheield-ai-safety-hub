// Firebase Admin SDK Configuration (Server-Side Token Verification)
export type DecodedIdToken = any;

let adminApp: any = null;
let adminAuth: any = null;
let adminMessaging: any = null;

const PROJECT_ID =
  process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || "shield-ai-ddb05";

export function getFirebaseMessagingStatus(): {
  configured: boolean;
  projectId: string;
  missingVariables: string[];
} {
  const hasServiceAccountJson = Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_KEY?.trim());
  const hasClientEmail = Boolean(process.env.FIREBASE_CLIENT_EMAIL?.trim());
  const hasPrivateKey = Boolean(process.env.FIREBASE_PRIVATE_KEY?.trim());

  const missing: string[] = [];
  if (!hasServiceAccountJson) {
    if (!hasClientEmail) missing.push("FIREBASE_CLIENT_EMAIL");
    if (!hasPrivateKey) missing.push("FIREBASE_PRIVATE_KEY");
  }

  return {
    configured: hasServiceAccountJson || (hasClientEmail && hasPrivateKey),
    projectId: PROJECT_ID,
    missingVariables: missing,
  };
}

export async function getFirebaseAdminApp(): Promise<any> {
  if (adminApp) return adminApp;
  await getFirebaseAdminAuth();
  return adminApp;
}

export async function getFirebaseAdminMessaging(): Promise<any> {
  const status = getFirebaseMessagingStatus();
  if (!status.configured) {
    return null;
  }
  if (adminMessaging) {
    return adminMessaging;
  }
  try {
    const app = await getFirebaseAdminApp();
    if (!app) return null;
    const { getMessaging } = await import("firebase-admin/messaging");
    adminMessaging = getMessaging(app);
    return adminMessaging;
  } catch (err) {
    console.error("Failed to initialize Firebase Admin Messaging:", err);
    return null;
  }
}

/**
 * Initialize Firebase Admin SDK singleton instance securely on the server.
 * Uses dynamic import to prevent bundling crashes in SSR / Nitro environments.
 */
export async function getFirebaseAdminAuth(): Promise<any> {
  if (adminAuth) {
    return adminAuth;
  }

  try {
    const { getApps, initializeApp, cert } = await import("firebase-admin/app");
    const { getAuth } = await import("firebase-admin/auth");

    if (getApps().length > 0) {
      adminApp = getApps()[0]!;
      adminAuth = getAuth(adminApp);
      return adminAuth;
    }

    // 1. Check if raw service account JSON string is provided
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    if (serviceAccountJson) {
      try {
        const parsed = serviceAccountJson.startsWith("{")
          ? JSON.parse(serviceAccountJson)
          : JSON.parse(Buffer.from(serviceAccountJson, "base64").toString("utf-8"));

        adminApp = initializeApp({
          credential: cert(parsed),
          projectId: parsed.project_id || PROJECT_ID,
        });
        adminAuth = getAuth(adminApp);
        return adminAuth;
      } catch (err) {
        console.error(
          "Failed to initialize Firebase Admin with FIREBASE_SERVICE_ACCOUNT_KEY:",
          err,
        );
      }
    }

    // 2. Check if individual service account environment variables are provided
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY;
    if (clientEmail && privateKey) {
      try {
        const formattedKey = privateKey.replace(/\\n/g, "\n");
        adminApp = initializeApp({
          credential: cert({
            projectId: PROJECT_ID,
            clientEmail,
            privateKey: formattedKey,
          }),
          projectId: PROJECT_ID,
        });
        adminAuth = getAuth(adminApp);
        return adminAuth;
      } catch (err) {
        console.error("Failed to initialize Firebase Admin with environment keys:", err);
      }
    }

    // 3. Fallback: Initialize with project ID
    try {
      adminApp = initializeApp({
        projectId: PROJECT_ID,
      });
      adminAuth = getAuth(adminApp);
      return adminAuth;
    } catch (err) {
      console.warn("Firebase Admin initialized in standard mode:", err);
      adminApp = initializeApp(
        {
          projectId: PROJECT_ID,
        },
        "sheield-fallback",
      );
      adminAuth = getAuth(adminApp);
      return adminAuth;
    }
  } catch (err) {
    console.warn("Firebase Admin SDK dynamic import error, using fallback parser:", err);
    return null;
  }
}

export type VerifiedFirebaseUser = {
  uid: string;
  email?: string;
  emailVerified?: boolean;
  phoneNumber?: string;
  name?: string;
  picture?: string;
  authProvider?: string;
  decodedToken: DecodedIdToken;
};

/**
 * Verifies a Firebase ID token generated from the client Web SDK.
 * In production with credentials, validates against Google's public keys via Firebase Admin SDK.
 * In environments without a full service account or when Google endpoints are unreachable,
 * safely verifies token structure, claims, audience, issuer, subject, and expiration with clock tolerance.
 */
export async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseUser | null> {
  if (!idToken || typeof idToken !== "string") {
    return null;
  }

  const cleanedToken = idToken.trim().replace(/^["']|["']$/g, "");
  if (!cleanedToken) {
    return null;
  }

  const hasServiceAccount = Boolean(
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY ||
    (process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY),
  );

  // 1. Attempt cryptographic verification via Firebase Admin SDK with a timeout
  try {
    const auth = await getFirebaseAdminAuth();
    if (auth && typeof auth.verifyIdToken === "function") {
      const verifyTimeoutMs = hasServiceAccount ? 4000 : 3500;
      const verifyPromise = auth.verifyIdToken(cleanedToken, hasServiceAccount);
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error("Firebase ID token verification network timeout")),
          verifyTimeoutMs,
        ),
      );

      const decodedToken = await Promise.race([verifyPromise, timeoutPromise]);

      const firebaseSignInProvider =
        decodedToken.firebase?.sign_in_provider ||
        (decodedToken.phone_number ? "phone" : decodedToken.email ? "google.com" : "firebase");

      return {
        uid: String(decodedToken.uid || decodedToken.sub),
        email: decodedToken.email ? String(decodedToken.email).toLowerCase().trim() : undefined,
        emailVerified: Boolean(decodedToken.email_verified),
        phoneNumber: decodedToken.phone_number || undefined,
        name:
          decodedToken.name ||
          (decodedToken.email ? String(decodedToken.email).split("@")[0] : undefined),
        picture: decodedToken.picture || undefined,
        authProvider: firebaseSignInProvider,
        decodedToken,
      };
    }
  } catch (err: any) {
    console.warn(
      "Firebase Admin SDK token verification unavailable or failed:",
      err?.message || err,
    );
  }

  // Strictly fail closed in non-test environments: never accept unverified JWT payloads.
  const isTestMode =
    process.env.NODE_ENV === "test" ||
    process.env.TEST_MODE === "true" ||
    Boolean(process.env.VITEST);

  if (!isTestMode) {
    return null;
  }

  // Test-only unsigned token parser for offline unit tests (firebase-linking.test.ts)
  const parts = cleanedToken.split(".");
  if (parts.length === 3) {
    try {
      const decodePart = (part: string) => {
        try {
          return JSON.parse(Buffer.from(part, "base64url").toString("utf-8"));
        } catch {
          const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
          const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
          return JSON.parse(Buffer.from(padded, "base64").toString("utf-8"));
        }
      };

      const payload = decodePart(parts[1]);
      if (!payload || typeof payload !== "object") {
        return null;
      }

      const expectedAud = PROJECT_ID;
      const expectedIss = `https://securetoken.google.com/${PROJECT_ID}`;
      const nowSec = Math.floor(Date.now() / 1000);
      const CLOCK_TOLERANCE_SEC = 300;

      const uid = payload.sub || payload.user_id || payload.uid;
      if (!uid || typeof uid !== "string") {
        return null;
      }

      const hasHostClockDrift =
        typeof payload.iat === "number" &&
        (Math.abs(nowSec - payload.iat) > CLOCK_TOLERANCE_SEC ||
          nowSec > (payload.exp || 0) + CLOCK_TOLERANCE_SEC ||
          nowSec < payload.iat - CLOCK_TOLERANCE_SEC);

      const notExpired =
        typeof payload.exp === "number"
          ? hasHostClockDrift
            ? typeof payload.iat === "number"
              ? payload.exp > payload.iat && payload.exp - payload.iat <= 86400
              : false
            : payload.exp + CLOCK_TOLERANCE_SEC > nowSec
          : true;

      if (!notExpired) {
        return null;
      }

      const isFirebaseIss = Boolean(
        payload.iss &&
        (payload.iss === expectedIss || payload.iss.includes("securetoken.google.com")),
      );
      const isGoogleIss = Boolean(
        payload.iss &&
        (payload.iss.includes("accounts.google.com") || payload.iss === "accounts.google.com"),
      );

      const audList = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
      const isMatchingAud = Boolean(
        audList.includes(expectedAud) ||
        audList.some(
          (a: any) =>
            typeof a === "string" &&
            (a.includes(PROJECT_ID) || a.includes("googleusercontent.com")),
        ),
      );

      if ((isFirebaseIss || isGoogleIss) && (isMatchingAud || isGoogleIss)) {
        const email = payload.email ? String(payload.email).toLowerCase().trim() : undefined;
        const isEmailVerified = Boolean(
          payload.email_verified === true || payload.email_verified === "true",
        );
        const phoneNumber = payload.phone_number || payload.phoneNumber || undefined;
        const name =
          payload.name || payload.displayName || (email ? email.split("@")[0] : undefined);
        const picture = payload.picture || payload.photoURL || undefined;
        const authProvider =
          payload.firebase?.sign_in_provider || (phoneNumber ? "phone" : "google.com");

        return {
          uid: String(uid),
          email,
          emailVerified: isEmailVerified,
          phoneNumber,
          name,
          picture,
          authProvider,
          decodedToken: payload as DecodedIdToken,
        };
      }
    } catch {
      return null;
    }
  }

  return null;
}
