"use client";

import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";

import { STROKE_BOX, STROKE_PATH } from "./hero-art";
import { DRIFT_ENDS } from "./hero-era";
import { PenStroke } from "./pen-stroke";
import { useIntroReveal } from "./use-intro-reveal";
import { Picture } from "@/components/site/picture";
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
  const dx = useSpring(px, spring);
  const dy = useSpring(py, spring);
  // Back in place before the scroll takes the robot over (hero-era.tsx).
  const { scrollY } = useScroll();
  const free = useTransform(scrollY, [0, DRIFT_ENDS], [1, 0]);
  const x = useTransform(() => dx.get() * free.get() * -DRIFT);
  const y = useTransform(() => dy.get() * free.get() * -DRIFT * 0.5);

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
      <div ref={robot} className="hero-robot absolute inset-0">
        <Picture
          name="/hero/robot"
          alt=""
          // No preload: the browser finds it as early by itself.
          loading="eager"
          fetchPriority="high"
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
        className="hero-stroke absolute top-[45.61%] -left-[265%] w-[390%] max-w-none"
      />
    </motion.div>
  );
}
