"use client";

import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";

import { STROKE_BOX, STROKE_PATH } from "./hero-art";
import { PenStroke } from "./pen-stroke";
import { useIntroReveal } from "./use-intro-reveal";
import { useMotionAllowed } from "@/lib/motion";

/** How far the scene follows the pointer, in px, at the edge of the screen. */
const DRIFT = 12;

/**
 * The robot, with the chrome pen stroke running in from the left, behind its
 * jaw, across the neck and off the right edge. The stroke image already has the
 * jaw cut out of it, so it simply sits on top.
 *
 * As the intro opens the robot moves in. The chrome stroke draws in once the
 * words are crossed out (hero-words.tsx).
 */
export function HeroScene(): ReactNode {
  const robot = useRef<HTMLDivElement>(null);
  const allowed = useMotionAllowed();

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 60, damping: 18, mass: 0.6 };
  const x = useSpring(
    useTransform(px, (v) => v * -DRIFT),
    spring
  );
  const y = useSpring(
    useTransform(py, (v) => v * -DRIFT * 0.5),
    spring
  );

  useEffect(() => {
    if (!allowed || !window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent): void => {
      px.set((e.clientX / window.innerWidth) * 2 - 1);
      py.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      px.set(0);
      py.set(0);
    };
  }, [allowed, px, py]);

  useIntroReveal(
    () => {
      if (robot.current) robot.current.style.transform = "translateX(16%)";
    },
    () => {
      const r = robot.current;
      if (!r) return;
      r.style.transform = "";
      r.animate(
        [{ transform: "translateX(16%)" }, { transform: "translateX(0)" }],
        { duration: 1500, easing: "cubic-bezier(.16,.8,.2,1)" }
      );
    }
  );

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      className="hero-scene pointer-events-none absolute end-0 aspect-[1500/2039]"
    >
      <div ref={robot} className="absolute inset-0">
        <Image
          src="/hero/robot.webp"
          alt=""
          width={1500}
          height={2039}
          preload
          sizes="(min-width: 1200px) and (min-aspect-ratio: 1/1) min(46vw, 72vh), min(80vw, 42vh)"
          className="size-full"
        />
        <Image
          src="/hero/robot-led.webp"
          alt=""
          width={750}
          height={1020}
          loading="eager"
          unoptimized
          className="hero-led absolute inset-0 size-full"
        />
      </div>
      <PenStroke
        id="hero-pen"
        src="/hero/stroke.webp"
        box={STROKE_BOX}
        path={STROKE_PATH}
        reach={130}
        duration={1800}
        delay={1550}
        className="absolute top-[45.61%] -left-[265%] w-[390%] max-w-none"
      />
    </motion.div>
  );
}
