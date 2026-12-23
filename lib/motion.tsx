"use client";

import { useSyncExternalStore, type ReactNode } from "react";

/**
 * Site-wide motion preference: motion is off when the visitor's device asks for
 * reduced motion. The inline head script mirrors it on
 * <html data-motion="on|off"> before first paint.
 */

function motionAllowedSnapshot(): boolean {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribe(callback: () => void): () => void {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

/** True when animations may run. Server render assumes yes. */
export function useMotionAllowed(): boolean {
  return useSyncExternalStore(subscribe, motionAllowedSnapshot, () => true);
}

/** Inverse of useMotionAllowed — kept for existing callers. */
export function useReducedMotion(): boolean {
  return !useMotionAllowed();
}

/** Non-hook check for imperative code (effects, rAF loops). */
export function isMotionAllowed(): boolean {
  if (typeof window === "undefined") return true;
  return motionAllowedSnapshot();
}

/** Subscribe imperative code to preference changes. */
export function onMotionChange(callback: () => void): () => void {
  return subscribe(callback);
}

/**
 * Kept so existing imports compile; the preference lives in an external store,
 * so no React context is needed.
 */
export function ReducedMotionProvider({
  children,
}: {
  children: ReactNode;
}): ReactNode {
  return children;
}
