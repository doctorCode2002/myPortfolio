"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Copies a text, and says whether it worked. */
export function CopyButton({
  text,
  labels,
  className,
}: {
  text: string;
  labels: { copy: string; copied: string; failed: string };
  className?: string;
}): ReactNode {
  const [state, setState] = useState<"copy" | "copied" | "failed">("copy");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("copy"), 2400);
  };

  return (
    <button type="button" onClick={() => void copy()} className={className}>
      <span aria-live="polite">{labels[state]}</span>
    </button>
  );
}
