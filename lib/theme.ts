"use client";

import { useSyncExternalStore } from "react";

/**
 * Light or dark. The site opens dark; a visitor's choice is remembered. It is
 * mirrored on <html data-theme="light|dark">: served as dark, and changed before
 * first paint by the inline head script (intro-script.ts) if they chose light.
 * globals.css does the rest.
 */
export const THEME_STORAGE_KEY = "theme";
const EVENT = "themechange";

function subscribe(callback: () => void): () => void {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}

export function useIsDark(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme === "dark",
    () => true
  );
}

export function setDark(dark: boolean): void {
  const theme = dark ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    /* private mode: the choice lasts for this page view */
  }
  window.dispatchEvent(new Event(EVENT));
}
