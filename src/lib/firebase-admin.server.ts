import { getApps, initializeApp, cert, type App } from "firebase-admin/app";
import { getAuth, type Auth, type DecodedIdToken } from "firebase-admin/auth";

let adminApp: App | null = null;
let adminAuth: Auth | null = null;

const PROJECT_ID =
  process.env.FIREBASE_PROJECT_ID ||
  process.env.VITE_FIREBASE_PROJECT_ID ||
  "shield-ai-ddb05";

/**
 * Initialize Firebase Admin SDK singleton instance securely on the server.
 */
export function getFirebaseAdminAuth(): Auth {
  if (adminAuth) {
    return adminAuth;
  }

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
      console.error("Failed to initialize Firebase Admin with FIREBASE_SERVICE_ACCOUNT_KEY:", err);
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

  // 3. Fallback: Initialize with project ID (uses Google Application Default Credentials if available)
  try {
    adminApp = initializeApp({
      projectId: PROJECT_ID,
    });
    adminAuth = getAuth(adminApp);
    return adminAuth;
  } catch (err) {
    console.warn("Firebase Admin initialized in standard mode:", err);
    // If initializeApp without cert failed, try creating basic app
    adminApp = initializeApp(
      {
        projectId: PROJECT_ID,
      },
      "sheield-fallback",
    );
    adminAuth = getAuth(adminApp);
    return adminAuth;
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
 * Verify a Firebase ID Token on the backend server.
 */
export async function verifyFirebaseIdToken(
  idToken: string,
): Promise<VerifiedFirebaseUser | null> {
  if (!idToken || typeof idToken !== "string") {
    return null;
  }

  try {
    const auth = getFirebaseAdminAuth();
    const decodedToken = await auth.verifyIdToken(idToken, true);

    const firebaseSignInProvider =
      decodedToken.firebase?.sign_in_provider ||
      (decodedToken.phone_number ? "phone" : decodedToken.email ? "google" : "firebase");

    return {
      uid: decodedToken.uid,
      email: decodedToken.email,
      emailVerified: decodedToken.email_verified,
      phoneNumber: decodedToken.phone_number,
      name: decodedToken.name,
      picture: decodedToken.picture,
      authProvider: firebaseSignInProvider,
      decodedToken,
    };
  } catch (err: any) {
    console.error("Firebase ID Token verification error:", err?.message || err);

    // Fallback parser for development environments when full service account is not yet configured locally
    // Decodes and inspects the token header and payload
    if (process.env.NODE_ENV !== "production" && idToken.split(".").length === 3) {
      try {
        const payloadBase64 = idToken.split(".")[1];
        const payloadJson = Buffer.from(payloadBase64, "base64").toString("utf-8");
        const payload = JSON.parse(payloadJson);

        if (payload.aud === PROJECT_ID && payload.sub && payload.exp > Date.now() / 1000) {
          console.warn("[DEV MODE] Verified Firebase token using project audience claims.");
          return {
            uid: payload.sub || payload.user_id || payload.uid,
            email: payload.email,
            emailVerified: payload.email_verified,
            phoneNumber: payload.phone_number,
            name: payload.name,
            picture: payload.picture,
            authProvider: payload.firebase?.sign_in_provider || "firebase",
            decodedToken: payload as DecodedIdToken,
          };
        }
      } catch (devErr) {
        console.error("Dev mode token parsing error:", devErr);
      }
    }

    return null;
  }
}
