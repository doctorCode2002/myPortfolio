"use client";

import { useRef, type ReactNode } from "react";

import { NOTE, STRIKES, WORDS } from "./hero-art";
import { hide, write } from "./pen-write";
import { useIntroReveal } from "./use-intro-reveal";

/** Round letters stick out a little past the capitals. */
const OVERSHOOT = 12;
const NOTE_AT = "translate(12 572) rotate(-4 0 160) scale(.86)";

/**
 * "VERY GOOD", crossed out in blue pen, corrected by hand to "excellent". All
 * outlines, 1000 units wide, so it needs no font and never shifts.
 */
export function HeroWords({ label }: { label: string }): ReactNode {
  const words = useRef<(SVGPathElement | null)[]>([]);
  const strikes = useRef<(SVGPathElement | null)[]>([]);
  const letters = useRef<(SVGPathElement | null)[]>([]);

  useIntroReveal(
    () => {
      for (const w of words.current)
        if (w) w.style.transform = "translateY(300px)";
      [...strikes.current, ...letters.current].forEach(hide);
    },
    () => {
      words.current.forEach((w, i) => {
        if (!w) return;
        w.style.transform = "";
        w.animate([{ transform: "translateY(300px)" }, { transform: "none" }], {
          duration: 1000,
          delay: i * 100,
          easing: "cubic-bezier(.2,.7,.1,1)",
          fill: "backwards",
        });
      });
      // Each word is crossed out, then the correction is written letter by letter.
      strikes.current.forEach((s, i) => write(s, 420, 750 + i * 480));
      letters.current.forEach((l, i) => write(l, 240, 1800 + i * 110));
    }
  );

  return (
    <div role="img" aria-label={label} className="hero-words relative">
      <svg viewBox="0 0 1000 760" className="size-full overflow-visible">
        {WORDS.map(({ top, height, d }, i) => (
          <g key={top} clipPath={`url(#hero-word-${i})`}>
            <clipPath id={`hero-word-${i}`}>
              <rect
                x={-OVERSHOOT}
                y={top - OVERSHOOT}
                width={1000 + OVERSHOOT * 2}
                height={height + OVERSHOOT * 2}
              />
            </clipPath>
            <path
              ref={(el) => void (words.current[i] = el)}
              d={d}
              fill="currentColor"
            />
          </g>
        ))}
        <g fill="var(--strike)">
          {STRIKES.map((d, i) => (
            <path key={i} ref={(el) => void (strikes.current[i] = el)} d={d} />
          ))}
        </g>
        <g transform={NOTE_AT} className="fill-mark">
          {NOTE.map((d, i) => (
            <path key={i} ref={(el) => void (letters.current[i] = el)} d={d} />
          ))}
        </g>
      </svg>
    </div>
  );
}
