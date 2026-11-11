/**
 * SHEield AI - Cinematic Intro Storage Controller
 * Manages one-time intro reveal preferences and accessibility checks.
 */

export const SHEIELD_INTRO_STORAGE_KEY = "sheield_intro_seen_v1";

/**
 * Checks whether the client should play the cinematic logo intro.
 * Returns false if:
 * 1. Running in SSR (no window object)
 * 2. Already seen in localStorage (sheield_intro_seen_v1 === "true")
 * 3. The user has requested reduced motion (prefers-reduced-motion)
 * 4. localStorage is unavailable, throws security error, or quota is exceeded
 */
export function shouldPlayCinematicIntro(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    // 1. Check persistent flag
    const alreadySeen = window.localStorage.getItem(SHEIELD_INTRO_STORAGE_KEY);
    if (alreadySeen === "true") {
      return false;
    }

    // 2. Check accessibility prefers-reduced-motion
    if (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      // Mark as seen so subsequent visits don't re-evaluate
      try {
        window.localStorage.setItem(SHEIELD_INTRO_STORAGE_KEY, "true");
      } catch {
        // Ignore quota/security errors
      }
      return false;
    }

    return true;
  } catch {
    // If localStorage access throws (e.g. restrictive iframe or private browsing block),
    // safely skip the intro to ensure the user can access the site immediately.
    return false;
  }
}

/**
 * Marks the cinematic intro as seen in localStorage.
 * Sets the flag immediately when playback begins so that page refreshes,
 * navigation changes, or tab closures never trigger a repeated playback loop.
 */
export function markCinematicIntroSeen(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(SHEIELD_INTRO_STORAGE_KEY, "true");
  } catch {
    // Graceful no-op on private browsing / quota restrictions
  }
}

/**
 * Helper strictly for testing or manual development reset.
 * Not called automatically during runtime or deployment.
 */
export function resetCinematicIntroSeen(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(SHEIELD_INTRO_STORAGE_KEY);
  } catch {
    // Graceful no-op
  }
}
