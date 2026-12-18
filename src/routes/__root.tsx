import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { registerSafetyServiceWorker } from "../lib/offline-emergency";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-warm px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-display text-primary">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error("Root Error Boundary caught:", error);
  const router = useRouter();
  const normalized = useMemo(
    () => (error instanceof Error ? error : new Error(String(error))),
    [error],
  );
  useEffect(() => {
    reportLovableError(normalized, { boundary: "tanstack_root_error_component" });
  }, [normalized]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-warm px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        {normalized.message && (
          <p className="mt-3 text-xs text-red-600/80 bg-red-50 p-2.5 rounded-xl border border-red-200/50 break-words font-mono text-left">
            {normalized.message}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover cursor-pointer"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-input bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent/40 cursor-pointer"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "SHEield AI — Your Safety, Our Priority" },
      {
        name: "description",
        content:
          "SHEield AI is an AI-powered women safety companion — real-time alerts, safe routes, silent SOS, and journey guardian to keep you safe every step of the way.",
      },
      { name: "author", content: "SHEield AI" },
      { property: "og:title", content: "SHEield AI — Your Safety, Our Priority" },
      {
        property: "og:description",
        content: "AI-powered women safety companion. Real-time alerts, safe routes, silent SOS.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "SHEield AI" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Playfair+Display:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

const fallbackQueryClient = new QueryClient();

function RootComponent() {
  const context = Route.useRouteContext();
  const queryClient = context?.queryClient ?? fallbackQueryClient;
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    registerSafetyServiceWorker();

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    if (typeof window !== "undefined") {
      setIsOffline(!navigator.onLine);
      window.addEventListener("online", handleOnline);
      window.addEventListener("offline", handleOffline);
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
      }
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {isOffline && (
        <div className="bg-amber-600 text-white text-xs font-bold py-2 px-4 text-center sticky top-0 z-50 shadow-md flex items-center justify-center gap-2">
          <span>⚠️ Offline Mode Active</span>
          <span className="font-normal opacity-90 hidden sm:inline">
            — Internet disconnected. Emergency contacts and native SMS emergency dispatch are
            available offline.
          </span>
        </div>
      )}
      <Outlet />
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}
