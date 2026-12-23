"use client";

import { useRef, type ReactNode, type RefObject } from "react";

import { usePenInView } from "./use-pen-in-view";

/** One stroke: a heartbeat that goes on to write </>. */
const LINE =
  "M-30 130H462Q486 130 498 110Q510 92 522 110Q532 130 548 130H562L574 148L598 20L624 218L644 130H664Q684 130 697 104Q708 86 719 106Q729 130 744 130H786L852 66L786 130L852 194Q872 222 886 194L934 60Q950 34 968 66L1034 130L968 194L1034 130H1470";

/** From medicine to code, drawn across the page when it scrolls into view. */
export function Pulse(): ReactNode {
  const root = useRef<SVGSVGElement>(null);
  const pen = useRef<SVGPathElement>(null);

  usePenInView(
    // Only read as an element, which an SVG is too.
    root as unknown as RefObject<HTMLElement | null>,
    () => {
      if (pen.current) pen.current.style.strokeDashoffset = "1";
      return () => {
        if (pen.current) pen.current.style.strokeDashoffset = "0";
      };
    },
    () => {
      if (!pen.current) return;
      pen.current.style.strokeDashoffset = "0";
      pen.current.animate(
        [{ strokeDashoffset: "1" }, { strokeDashoffset: "0" }],
        { duration: 2200, easing: "cubic-bezier(.45,.05,.4,1)" }
      );
    }
  );

  return (
    <svg
      ref={root}
      viewBox="0 0 1440 240"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="pulse"
    >
      <path
        ref={pen}
        d={LINE}
        pathLength={1}
        strokeDasharray="1 2"
        fill="none"
        stroke="var(--mark)"
        strokeWidth={10}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
