// Client-side IndexedDB & SMS Fallback Utility for Offline Emergency Mode

const DB_NAME = "sheield_offline_db";
const DB_VERSION = 1;
const STORE_CONTACTS = "cached_contacts";
const STORE_QUEUED_SOS = "queued_sos_alerts";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      return reject(new Error("IndexedDB not available"));
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (e) => {
      const db = (e.target as any).result as IDBDatabase;
      if (!db.objectStoreNames.contains(STORE_CONTACTS)) {
        db.createObjectStore(STORE_CONTACTS, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_QUEUED_SOS)) {
        db.createObjectStore(STORE_QUEUED_SOS, { keyPath: "local_id" });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function storeContactsOffline(
  contacts: Array<{ id: string; name: string; phone: string; relation: string }>,
) {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_CONTACTS, "readwrite");
      const store = tx.objectStore(STORE_CONTACTS);
      store.clear();
      for (const c of contacts) {
        store.put(c);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } catch (err) {
    console.warn("Failed to cache emergency contacts offline:", err);
  }
}

export async function getCachedContactsOffline(): Promise<
  Array<{ id: string; name: string; phone: string; relation: string }>
> {
  try {
    const db = await openDb();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_CONTACTS, "readonly");
      const store = tx.objectStore(STORE_CONTACTS);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export const MAX_OFFLINE_SOS_RETRIES = 5;

export async function queueOfflineSosEvent(event: {
  triggerType: string;
  latitude?: number;
  longitude?: number;
  timestamp: string;
  idempotencyKey?: string;
}) {
  try {
    const db = await openDb();
    const idempotencyKey =
      event.idempotencyKey ||
      (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `offline-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    const item = {
      local_id: "offline_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      ...event,
      idempotencyKey,
      retryCount: 0,
      syncStatus: "QUEUED" as "QUEUED" | "FAILED",
      synced: false,
    };
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_QUEUED_SOS, "readwrite");
      const store = tx.objectStore(STORE_QUEUED_SOS);
      store.put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    return item;
  } catch (err) {
    console.warn("Could not queue offline SOS:", err);
    return null;
  }
}

export async function markOfflineSosSyncAttempt(localId: string, errorMessage?: string) {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_QUEUED_SOS, "readwrite");
      const store = tx.objectStore(STORE_QUEUED_SOS);
      const getReq = store.get(localId);
      getReq.onsuccess = () => {
        const record = getReq.result;
        if (!record) return;
        const nextRetry = (record.retryCount || 0) + 1;
        record.retryCount = nextRetry;
        record.lastError = errorMessage || "Sync failed";
        record.syncStatus = nextRetry >= MAX_OFFLINE_SOS_RETRIES ? "FAILED" : "QUEUED";
        store.put(record);
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } catch (err) {
    console.warn("Could not update offline SOS retry status:", err);
  }
}

export async function getPendingOfflineSosEvents(): Promise<any[]> {
  try {
    const db = await openDb();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_QUEUED_SOS, "readonly");
      const store = tx.objectStore(STORE_QUEUED_SOS);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function clearSyncedOfflineSos(localId: string) {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_QUEUED_SOS, "readwrite");
      const store = tx.objectStore(STORE_QUEUED_SOS);
      store.delete(localId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } catch (err) {
    console.warn("Could not delete synced SOS item:", err);
  }
}

/**
 * Builds standard SMS deep-link URI for native mobile SMS client execution
 * Formats: sms:+919876543210?body=... (Android/iOS universal)
 */
export function buildEmergencySmsUri(
  phone: string,
  lat?: number,
  lng?: number,
  userName: string = "User",
): string {
  const cleanPhone = phone.replace(/[^0-9+]/g, "");
  const coordsText =
    lat && lng ? `My coordinates: https://maps.google.com/?q=${lat},${lng}` : "Location pending.";
  const body = encodeURIComponent(
    `EMERGENCY SOS: I am in active danger and require immediate assistance! - ${userName}. ${coordsText}`,
  );

  // Standard universal cross-platform URI
  return `sms:${cleanPhone}?body=${body}`;
}

/**
 * Registers offline service worker safely
 */
export function registerSafetyServiceWorker() {
  if (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    (import.meta.env?.PROD ||
      (typeof process !== "undefined" && process.env?.NODE_ENV === "production"))
  ) {
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => console.log("SHEield Service Worker active:", reg.scope))
      .catch((err) => console.warn("SW registration error:", err));
  }
}
