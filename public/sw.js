// SHEield AI Safety Platform - Emergency Service Worker
const CACHE_NAME = "sheield-safety-v2";
const OFFLINE_URLS = ["/", "/favicon.png", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(OFFLINE_URLS).catch((err) => {
        console.warn("Pre-caching partial failure:", err);
      });
    }),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name)),
      );
    }),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  // Only handle same-origin GET requests; never cache authenticated API or serverFn calls
  if (event.request.method !== "GET") return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;
  if (reqUrl.pathname.startsWith("/api/") || reqUrl.pathname.startsWith("/_serverFn")) return;

  event.respondWith(
    fetch(event.request).catch(() => {
      return caches.match(event.request).then((response) => {
        if (response) return response;
        if (event.request.mode === "navigate") {
          return caches.match("/");
        }
        return new Response("Offline emergency mode active", {
          status: 503,
          statusText: "Service Unavailable (Offline)",
        });
      });
    }),
  );
});

// Handle incoming FCM / Web Push emergency notifications
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { notification: { title: "SHEield AI Emergency SOS", body: event.data?.text() || "" } };
  }

  const notif = data.notification || {};
  const payloadData = data.data || {};
  const title = notif.title || payloadData.title || "🚨 SHEield AI Emergency SOS";
  const body =
    notif.body || payloadData.body || "An emergency SOS alert requires your immediate attention.";

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: "/favicon.png",
      badge: "/favicon.png",
      tag: payloadData.sosAlertId ? `sos-${payloadData.sosAlertId}` : "sheield-sos",
      requireInteraction: true,
      data: {
        url: payloadData.alertUrl || "/dashboard?tab=SOS",
        sosAlertId: payloadData.sosAlertId || null,
      },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || "/dashboard?tab=SOS";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    }),
  );
});
