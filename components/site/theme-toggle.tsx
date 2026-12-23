"use client";

import type { ReactNode } from "react";

import { withInkDrop } from "@/lib/ink-drop";
import { setDark, useIsDark } from "@/lib/theme";

/** One icon for both states: a circle, half ink and half paper. The change
 * itself is a drop of ink falling out of it (lib/ink-drop.ts). */
export function ThemeToggle({ label }: { label: string }): ReactNode {
  const dark = useIsDark();
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={dark}
      title={label}
      onClick={(e) => withInkDrop(e.currentTarget, () => setDark(!dark))}
      className="hover:text-mark grid size-10 place-items-center transition-colors"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={`size-6 ${dark ? "rotate-180" : ""}`}
      >
        <circle
          cx="12"
          cy="12"
          r="9"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
      </svg>
    </button>
  );
}
