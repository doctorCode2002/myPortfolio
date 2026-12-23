"use client";

import { useRef, type ReactNode } from "react";

import { useIntroReveal } from "./use-intro-reveal";

/**
 * A rendered chrome pen stroke that draws itself as the intro opens: a mask
 * follows the stroke's centre line and uncovers the image behind it.
 */
export function PenStroke({
  id,
  src,
  box: [x, y, width, height],
  path,
  reach,
  duration,
  delay,
  className,
}: {
  id: string;
  src: string;
  /** Where the image sits in the path's coordinates: x, y, width, height. */
  box: readonly [number, number, number, number];
  path: string;
  /** Mask width: the tube plus its shadow. */
  reach: number;
  duration: number;
  delay: number;
  className?: string;
}): ReactNode {
  const pen = useRef<SVGPathElement>(null);
  const image = useRef<SVGImageElement>(null);

  useIntroReveal(
    () => {
      if (pen.current) pen.current.style.strokeDashoffset = "1";
      image.current?.setAttribute("mask", `url(#${id})`);
    },
    () => {
      const p = pen.current;
      if (!p) return;
      p.style.strokeDashoffset = "0";
      const draw = p.animate(
        [{ strokeDashoffset: "1" }, { strokeDashoffset: "0" }],
        {
          duration,
          delay,
          easing: "cubic-bezier(.45,.05,.3,1)",
          fill: "backwards",
        }
      );
      draw.onfinish = () => image.current?.removeAttribute("mask");
    }
  );

  const rect = { x, y, width, height };
  return (
    <svg viewBox={`${x} ${y} ${width} ${height}`} className={className}>
      <mask id={id} maskUnits="userSpaceOnUse" {...rect}>
        <path
          ref={pen}
          d={path}
          pathLength={1}
          fill="none"
          stroke="#fff"
          strokeWidth={reach}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="1 2"
        />
      </mask>
      <image ref={image} href={src} {...rect} />
    </svg>
  );
}
