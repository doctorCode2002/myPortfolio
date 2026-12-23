import { useEffect, type RefObject } from "react";

import { isMotionAllowed } from "@/lib/motion";

/**
 * Plays pen marks once, when their text scrolls into view. The page is served
 * with the marks in place, so without JavaScript or motion, or if the text is
 * already on screen, nothing is hidden. `hide` returns how to put them back.
 */
export function usePenInView(
  root: RefObject<HTMLElement | null>,
  hide: () => () => void,
  draw: () => void
): void {
  useEffect(() => {
    const el = root.current;
    if (!el || !isMotionAllowed()) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    const restore = hide();
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
        seen.disconnect();
        draw();
      },
      { rootMargin: "0px 0px -30% 0px" }
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      restore();
    };
    // The callbacks only read refs, so the first ones stay correct.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
