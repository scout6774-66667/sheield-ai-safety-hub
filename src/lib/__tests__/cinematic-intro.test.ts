import test from "node:test";
import assert from "node:assert/strict";
import {
  SHEIELD_INTRO_STORAGE_KEY,
  shouldPlayCinematicIntro,
  markCinematicIntroSeen,
  resetCinematicIntroSeen,
} from "../intro-storage.ts";

test("Cinematic Intro Storage - Storage key contract", () => {
  assert.equal(
    SHEIELD_INTRO_STORAGE_KEY,
    "sheield_intro_seen_v1",
    "Must use exact persistent key 'sheield_intro_seen_v1'",
  );
});

test("Cinematic Intro Storage - Evaluates clean first visit and marks seen", () => {
  // Mock localStorage and window
  const store: Record<string, string> = {};
  const mockLocalStorage = {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, val: string) => {
      store[key] = String(val);
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      for (const k of Object.keys(store)) delete store[k];
    },
  };

  const originalWindow = globalThis.window;
  (globalThis as any).window = {
    localStorage: mockLocalStorage,
    matchMedia: () => ({ matches: false }),
  };

  try {
    // 1. Initial visit: Not seen before, reduced motion false => Should play
    assert.equal(shouldPlayCinematicIntro(), true, "First visit must allow intro playback");

    // 2. Mark as seen
    markCinematicIntroSeen();
    assert.equal(
      mockLocalStorage.getItem("sheield_intro_seen_v1"),
      "true",
      "Persistent flag must be set to 'true'",
    );

    // 3. Second visit (or refresh): should NOT play
    assert.equal(
      shouldPlayCinematicIntro(),
      false,
      "Subsequent visit must never replay intro once flag is set",
    );

    // 4. Reset helper
    resetCinematicIntroSeen();
    assert.equal(mockLocalStorage.getItem("sheield_intro_seen_v1"), null);
    assert.equal(shouldPlayCinematicIntro(), true, "After reset, should play again");
  } finally {
    (globalThis as any).window = originalWindow;
  }
});

test("Cinematic Intro Storage - Respects prefers-reduced-motion accessibility preference", () => {
  const store: Record<string, string> = {};
  const mockLocalStorage = {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, val: string) => {
      store[key] = String(val);
    },
    removeItem: (key: string) => {
      delete store[key];
    },
  };

  const originalWindow = globalThis.window;
  (globalThis as any).window = {
    localStorage: mockLocalStorage,
    matchMedia: (query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
    }),
  };

  try {
    // Reduced motion is requested => intro must NOT play
    const shouldPlay = shouldPlayCinematicIntro();
    assert.equal(shouldPlay, false, "Must skip intro when prefers-reduced-motion is active");
    assert.equal(
      mockLocalStorage.getItem("sheield_intro_seen_v1"),
      "true",
      "Must mark as seen to prevent re-evaluation",
    );
  } finally {
    (globalThis as any).window = originalWindow;
  }
});

test("Cinematic Intro Storage - Gracefully handles storage access exceptions", () => {
  const originalWindow = globalThis.window;
  (globalThis as any).window = {
    get localStorage() {
      throw new Error("SecurityError: Access denied to localStorage");
    },
    matchMedia: () => ({ matches: false }),
  };

  try {
    // When storage throws, safely returns false to guarantee access to site
    assert.doesNotThrow(() => {
      const result = shouldPlayCinematicIntro();
      assert.equal(result, false, "Must skip intro when storage throws");
    });

    assert.doesNotThrow(() => {
      markCinematicIntroSeen();
    });
  } finally {
    (globalThis as any).window = originalWindow;
  }
});
