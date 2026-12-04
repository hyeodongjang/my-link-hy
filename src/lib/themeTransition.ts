import { flushSync } from "react-dom";

interface DocumentWithViewTransition {
  startViewTransition?: (callback: () => void) => {
    finished: Promise<void>;
  };
}

let activeTransitionCount = 0;

/**
 * Syncs root `.dark` class and accent CSS variables immediately on the document element
 * so View Transition snapshots capture the exact target theme in a single frame.
 */
export function applyThemeTokensToRoot(
  isDark: boolean,
  accentColor: string,
  accentWeakColor: string,
): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", isDark);
  root.style.setProperty("--mylink-accent", accentColor);
  root.style.setProperty("--mylink-accent-weak", accentWeakColor);
}

/**
 * Runs a theme update inside the browser View Transitions API when supported
 * and motion is not reduced, temporarily suppressing per-element CSS transitions
 * so all surfaces, text, and borders cross-fade together without tearing.
 */
export function runSmoothThemeTransition(applyTheme: () => void): void {
  if (typeof document === "undefined" || typeof window === "undefined") {
    applyTheme();
    return;
  }

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const doc = document as Document & DocumentWithViewTransition;

  if (prefersReducedMotion || typeof doc.startViewTransition !== "function") {
    applyTheme();
    return;
  }

  const root = document.documentElement;
  activeTransitionCount += 1;
  root.classList.add("theme-transitioning");

  let transition: { finished: Promise<void> } | undefined;
  try {
    transition = doc.startViewTransition(() => {
      flushSync(() => {
        applyTheme();
      });
    });
  } catch {
    applyTheme();
  }

  const cleanup = () => {
    activeTransitionCount = Math.max(0, activeTransitionCount - 1);
    if (activeTransitionCount === 0) {
      root.classList.remove("theme-transitioning");
    }
  };

  if (transition?.finished) {
    void transition.finished.finally(cleanup);
  } else {
    cleanup();
  }
}
