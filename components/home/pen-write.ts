import { isMotionAllowed } from "@/lib/motion";

/** Clips that hide and show a pen mark, with room for strokes that stick out. */
const HIDDEN = "inset(-20% 110% -20% -10%)";
const SHOWN = "inset(-20% -10% -20% -10%)";

type Mark = HTMLElement | SVGElement | null;

/** Hides a pen mark until `write` uncovers it. */
export function hide(mark: Mark): void {
  if (mark) mark.style.clipPath = HIDDEN;
}

/** Uncovers a pen mark from left to right, the way it was written. */
export function write(mark: Mark, duration: number, delay: number): void {
  if (!mark) return;
  mark.style.clipPath = "";
  if (!isMotionAllowed()) return;
  mark.animate([{ clipPath: HIDDEN }, { clipPath: SHOWN }], {
    duration,
    delay,
    easing: "ease-in-out",
    fill: "backwards",
  });
}
