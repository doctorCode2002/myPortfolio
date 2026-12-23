"use client";

import { useRef, type ReactNode } from "react";

import { STRIKES } from "./hero-art";
import { hide, write } from "./pen-write";
import { usePenInView } from "./use-pen-in-view";

/**
 * A sentence corrected by hand: the last words are crossed out and the right
 * answer is written underneath. The pen writes when it scrolls into view.
 * Server-rendered in its final state, so it reads without JavaScript or motion.
 */
export function Correction({
  as: Tag = "p",
  id,
  text,
  wrong,
  right,
  size = "large",
}: {
  as?: "p" | "h2" | "h3";
  id?: string;
  text: string;
  wrong: string;
  right: string;
  /**
   * Huge puts the answer beside the crossed-out word instead of under it. Row
   * keeps the sentence on one line on wide screens.
   */
  size?: "large" | "huge" | "row";
}): ReactNode {
  const root = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);
  const strike = useRef<SVGSVGElement>(null);
  const note = useRef<HTMLSpanElement>(null);

  usePenInView(
    root,
    () => {
      const marks = [strike.current, note.current];
      marks.forEach(hide);
      return () => {
        for (const m of marks) if (m) m.style.clipPath = "";
      };
    },
    () => {
      write(strike.current, 420, 250);
      write(note.current, 700, 800);
    }
  );

  const huge = size === "huge";
  const type = {
    huge: "text-[clamp(2.75rem,15vw,17rem)] leading-[0.92]",
    large:
      "wide:text-[clamp(3.5rem,5.1vw,6.5rem)] text-[clamp(2.25rem,10vw,5rem)] leading-[0.98]",
    row: "wide:text-[min(4.6vw,8.4svh)] text-[clamp(2rem,min(9vw,11svh),3.75rem)] leading-[0.98]",
  }[size];
  return (
    <Tag ref={root} id={id} className={`font-black tracking-[-0.03em] ${type}`}>
      {text} {huge && <br />}
      <del className="relative inline-block whitespace-nowrap no-underline">
        {wrong}
        <svg
          ref={strike}
          data-mark=""
          viewBox="-30 85 1060 105"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute top-[0.42em] -left-[0.12em] h-[0.3em] w-[calc(100%+0.24em)] overflow-visible"
        >
          <path d={STRIKES[0]} fill="var(--strike)" />
        </svg>
      </del>{" "}
      <ins
        className={`font-hand text-mark origin-left -rotate-3 leading-[0.8] font-normal tracking-normal no-underline ${huge ? "ml-[0.06em] inline-block translate-y-[0.06em] text-[1.05em]" : "mt-[0.2em] block text-[1.35em]"}`}
      >
        <span
          ref={note}
          data-mark=""
          className="inline-block pr-[0.1em] whitespace-nowrap"
        >
          {right}
        </span>
      </ins>
    </Tag>
  );
}
