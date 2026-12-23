"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";

import type { ServiceGroup } from "@/lib/content/services";

const ROBOTS: Record<
  ServiceGroup,
  { src: string; width: number; height: number }
> = {
  brand: { src: "/robots/cap.webp", width: 808, height: 931 },
  motion: { src: "/robots/camera.webp", width: 560, height: 769 },
  product: { src: "/robots/phone.webp", width: 1000, height: 654 },
  automation: { src: "/robots/paper.webp", width: 900, height: 1291 },
};

/**
 * The robot doing the group's job: wearing the brand, filming the motion,
 * showing the product, carrying the paperwork away. It rises into place the first time it is seen, and the camera flashes once.
 * Sizes and places are in globals.css under "service robots".
 */
export function ServiceRobot({ group }: { group: ServiceGroup }): ReactNode {
  const box = useRef<HTMLDivElement>(null);
  const robot = ROBOTS[group];

  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.seen = "false";
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        el.dataset.seen = "true";
        seen.disconnect();
      },
      { threshold: 0.35 }
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      delete el.dataset.seen;
    };
  }, []);

  return (
    <div
      ref={box}
      aria-hidden="true"
      className={`service-robot service-robot-${group}`}
    >
      <div className="size-full overflow-clip">
        <Image
          {...robot}
          alt=""
          sizes="(min-width: 1024px) 30vw, 60vw"
          className="h-auto w-full"
        />
      </div>
      {group === "motion" ? <span className="service-flash" /> : null}
    </div>
  );
}
