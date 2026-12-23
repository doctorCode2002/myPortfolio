"use client";

import { useRef, type ReactNode } from "react";

import { STRIKES } from "./hero-art";
import { hide, write } from "./pen-write";
import { usePenInView } from "./use-pen-in-view";

const SIZES = {
  large:
    "wide:text-[clamp(1.875rem,2.9vw,3.25rem)] text-[clamp(1.125rem,min(6.2vw,9vw_-_0.65rem),2.75rem)]",
  huge: "wide:text-[min(4.3vw,8svh)] text-[clamp(1.5rem,7vw,3.25rem)]",
  small: "text-[clamp(1.25rem,min(5.6vw,3.2svh),1.75rem)]",
};

/** A client's words, untouched, with the part that matters underlined in pen. */
export function QuoteSlip({
  quote,
  mark,
  size = "large",
}: {
  quote: string;
  /** Exact words from the quote. If they are not in it, nothing is marked. */
  mark: string;
  size?: "large" | "huge" | "small";
}): ReactNode {
  const root = useRef<HTMLQuoteElement>(null);
  const line = useRef<SVGSVGElement>(null);

  usePenInView(
    root,
    () => {
      hide(line.current);
      return () => {
        if (line.current) line.current.style.clipPath = "";
      };
    },
    () => write(line.current, 500, 500)
  );

  const at = quote.indexOf(mark);
  const after = quote.slice(at + mark.length);
  // Punctuation stays on the marked words' line.
  const stop = /^[.,!?]?/.exec(after)?.[0] ?? "";
  return (
    <blockquote
      ref={root}
      className={`leading-[1.12] font-black tracking-[-0.025em] text-balance ${SIZES[size]}`}
    >
      {at < 0 ? (
        quote
      ) : (
        <>
          {quote.slice(0, at)}
          <span className="whitespace-nowrap">
            <span className="relative inline-block">
              {mark}
              <svg
                ref={line}
                data-mark=""
                viewBox="-30 85 1060 105"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute top-[0.92em] -left-[0.06em] h-[0.26em] w-[calc(100%+0.12em)] overflow-visible"
              >
                <path d={STRIKES[0]} fill="var(--strike)" />
              </svg>
            </span>
            {stop}
          </span>
          {after.slice(stop.length)}
        </>
      )}
    </blockquote>
  );
}
