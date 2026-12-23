"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

import { useIntroDone } from "@/components/site/intro-state";
import { isMotionAllowed } from "@/lib/motion";

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Entrance that starts as the intro opens. `arm` puts elements in their start
 * pose while the intro still covers them; `play` animates them into place.
 *
 * Everything is server-rendered in its final state. On a return visit (no
 * intro) or with motion off neither runs, so nothing flashes or stays hidden.
 */
export function useIntroReveal(arm: () => void, play: () => void): void {
  const armed = useRef(false);
  const fns = useRef({ arm, play });
  const introDone = useIntroDone();

  useIsoLayoutEffect(() => {
    if (
      !document.documentElement.hasAttribute("data-intro") ||
      !isMotionAllowed()
    )
      return;
    armed.current = true;
    fns.current.arm();
  }, []);

  useEffect(() => {
    if (!introDone || !armed.current) return;
    armed.current = false;
    fns.current.play();
  }, [introDone]);
}
