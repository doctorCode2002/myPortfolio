"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { STRIKES } from "./hero-art";
import { hide, write } from "./pen-write";
import { isMotionAllowed } from "@/lib/motion";

/**
 * A sentence corrected by hand: the last words are crossed out and the right
 * answer is written underneath. The pen writes when it scrolls into view.
 * Server-rendered in its final state, so it reads without JavaScript or motion.
 */
export function Correction({
  text,
  wrong,
  right,
}: {
  text: string;
  wrong: string;
  right: string;
}): ReactNode {
  const root = useRef<HTMLParagraphElement>(null);
  const strike = useRef<SVGSVGElement>(null);
  const note = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || !isMotionAllowed()) return;
    // Already on screen or above it: leave it as it is.
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    const marks = [strike.current, note.current];
    marks.forEach(hide);
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
        seen.disconnect();
        write(strike.current, 420, 250);
        write(note.current, 700, 800);
      },
      { rootMargin: "0px 0px -30% 0px" }
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      for (const m of marks) if (m) m.style.clipPath = "";
    };
  }, []);

  return (
    <p
      ref={root}
      className="wide:text-[clamp(3.5rem,5.1vw,6.5rem)] text-[clamp(2.25rem,10vw,5rem)] leading-[0.98] font-black tracking-[-0.03em]"
    >
      {text}{" "}
      <del className="relative inline-block whitespace-nowrap no-underline">
        {wrong}
        <svg
          ref={strike}
          viewBox="-30 85 1060 105"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute top-[0.42em] -left-[0.12em] h-[0.3em] w-[calc(100%+0.24em)] overflow-visible"
        >
          <path d={STRIKES[0]} fill="var(--strike)" />
        </svg>
      </del>{" "}
      <ins className="font-hand mt-[0.2em] block origin-left -rotate-3 text-[1.35em] leading-[0.8] font-normal tracking-normal text-(--note) no-underline">
        <span ref={note} className="inline-block pr-[0.1em] whitespace-nowrap">
          {right}
        </span>
      </ins>
    </p>
  );
}
