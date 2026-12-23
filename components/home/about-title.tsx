"use client";

import { useId, useRef, type ReactNode } from "react";

import { LOOP, LOOP_BOX, LOOP_PATH } from "./hero-art";
import { hide, write } from "./pen-write";
import { usePenInView } from "./use-pen-in-view";

/** The About headline: two words circled in pen, with a note by hand. */
export function AboutTitle({
  id,
  circled,
  title,
  note,
  children,
}: {
  id: string;
  circled: string;
  title: string;
  note: string;
  /** Sits beside the note on wide screens. */
  children: ReactNode;
}): ReactNode {
  const mask = useId();
  const root = useRef<HTMLDivElement>(null);
  const loop = useRef<SVGPathElement>(null);
  const pen = useRef<SVGPathElement>(null);
  const hand = useRef<HTMLSpanElement>(null);

  usePenInView(
    root,
    () => {
      loop.current?.setAttribute("mask", `url(#${mask})`);
      if (pen.current) pen.current.style.strokeDashoffset = "1";
      hide(hand.current);
      return () => {
        loop.current?.removeAttribute("mask");
        if (hand.current) hand.current.style.clipPath = "";
      };
    },
    () => {
      const p = pen.current;
      if (p) {
        p.style.strokeDashoffset = "0";
        p.animate([{ strokeDashoffset: "1" }, { strokeDashoffset: "0" }], {
          duration: 900,
          delay: 250,
          easing: "cubic-bezier(.45,.05,.3,1)",
          fill: "backwards",
        }).onfinish = () => loop.current?.removeAttribute("mask");
      }
      write(hand.current, 600, 1200);
    }
  );

  const [x, y, width, height] = LOOP_BOX;
  return (
    <div ref={root}>
      <h2
        id={id}
        className="text-[clamp(2.75rem,11vw,11rem)] leading-[1.1] font-black tracking-[-0.035em]"
      >
        <span className="relative inline-block whitespace-nowrap">
          {circled}
          <svg
            viewBox={LOOP_BOX.join(" ")}
            aria-hidden="true"
            className="fill-mark pointer-events-none absolute top-[-0.26em] left-[-0.3em] w-[6.3em] max-w-none overflow-visible"
          >
            <mask
              id={mask}
              maskUnits="userSpaceOnUse"
              {...{ x, y, width, height }}
            >
              <path
                ref={pen}
                d={LOOP_PATH}
                pathLength={1}
                fill="none"
                stroke="#fff"
                strokeWidth={13}
                strokeLinecap="round"
                strokeDasharray="1 2"
              />
            </mask>
            <path ref={loop} d={LOOP} />
          </svg>
        </span>{" "}
        <span className="block">{title}</span>
      </h2>
      <div className="wide:flex-row wide:justify-between mt-4 flex flex-col gap-8">
        <p className="font-hand text-mark origin-left -rotate-3 text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.9]">
          <span ref={hand} className="inline-block pr-[0.1em]">
            {note}
          </span>
        </p>
        {children}
      </div>
    </div>
  );
}
