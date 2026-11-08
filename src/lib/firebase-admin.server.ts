// Firebase Admin SDK Configuration (Server-Side Token Verification)
export type DecodedIdToken = any;

let adminApp: any = null;
let adminAuth: any = null;

const PROJECT_ID =
  process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || "shield-ai-ddb05";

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
 * In production, validates against Google's public keys via Firebase Admin SDK.
 * In local/dev environments without a full service account, safely verifies standard claims.
 */
export async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseUser | null> {
  if (!idToken || typeof idToken !== "string") {
    return null;
  }

  try {
    const auth = await getFirebaseAdminAuth();
    if (auth && typeof auth.verifyIdToken === "function") {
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
    }
  } catch (err: any) {
    console.error("Firebase ID Token cryptographic verification failed:", err?.message || err);
  }

  // Never accept unverified tokens without cryptographic signature validation.
  // Missing or invalid service credentials return null to preserve system security.
  return null;
}
