"use client";

import { useEffect, useState } from "react";
import { CONFIG } from "@/lib/config";

const VEIL_DURATION_MS = 1250;

/**
 * First-visit wordmark reveal. The veil is purely decorative and never
 * intercepts pointer events, so the storefront stays usable behind it.
 */
export function OpeningTransition() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const compact =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    if (reduced || compact) return false;
    try {
      return window.sessionStorage.getItem(CONFIG.SESSION_KEYS.OPENING_SEEN) !== "1";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const compact =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;

    let alreadySeen = false;
    try {
      alreadySeen =
        window.sessionStorage.getItem(CONFIG.SESSION_KEYS.OPENING_SEEN) === "1";
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen || reduced || compact) {
      try {
        window.sessionStorage.setItem(
          CONFIG.SESSION_KEYS.OPENING_SEEN,
          "1"
        );
      } catch {
        // Session storage can be blocked; the reveal simply repeats.
      }
      return;
    }

    try {
      window.sessionStorage.setItem(CONFIG.SESSION_KEYS.OPENING_SEEN, "1");
    } catch {
      // Non-fatal.
    }

    const timer = window.setTimeout(() => setVisible(false), VEIL_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center animate-veil"
      style={{
        background:
          "radial-gradient(1200px 700px at 50% 40%, #0a3f72 0%, #061a33 55%, #000000 100%)",
      }}
    >
      <div className="flex flex-col items-center gap-5 px-6">
        <span className="text-[0.6rem] uppercase tracking-[0.55em] text-espresso-muted animate-fade">
          Est. 2026
        </span>
        <img
          src="/wopaa-logo.webp"
          alt={`${CONFIG.BRAND.NAME} logo`}
          className="h-32 w-auto object-contain animate-wordmark sm:h-40"
        />
        <span className="h-px w-40 origin-left bg-terracotta/70 animate-rule sm:w-56" />
        <span className="text-[0.65rem] uppercase tracking-[0.4em] text-espresso-muted animate-fade [animation-delay:260ms]">
          Considered goods
        </span>
      </div>
    </div>
  );
}
