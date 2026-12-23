"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { useIntroDone } from "@/components/site/intro-state";
import { useMotionAllowed } from "@/lib/motion";

/**
 * The clip of the robot turning to the camera, as numbered pictures in
 * public/hero/turn. All positions are in parts of the full 9:16 video frame.
 */
const FRAMES = 48;
/** The part of the video frame the pictures hold: x, y, width, height. */
const CROP = { x: 0, y: 0.25, w: 1, h: 0.75 };
/** The robot of the hero sits flush right in the frame: 1000 of 1080 wide. */
const FRAME_PER_ROBOT = 1.08;
const FRAME_RATIO = 1920 / 1080;
/** The middle of the visor: in profile, and once it looks at us. */
const VISOR_SIDE = { x: 0.13, y: 0.6 };
const VISOR_FRONT = { x: 0.5, y: 0.6 };

/** The scroll, from 0 to 1, in the order things happen. */
const TIMES = {
  leave: [0, 0.13],
  move: [0.025, 0.405],
  turn: [0.04, 0.405],
  era: [0.115, 0.36],
  into: [0.5, 0.785],
  fill: [0.65, 0.76],
} as const;

/** Scroll in px after which the pointer no longer moves the robot. */
export const DRIFT_ENDS = 120;

type Point = { x: number; y: number };

const clamp = (v: number): number => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const during = (p: number, [from, to]: readonly [number, number]): number => {
  const t = clamp((p - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** Far apart first, so a half-loaded turn already covers the whole move. */
function loadOrder(): number[] {
  const order = new Set<number>([FRAMES - 1]);
  for (const step of [16, 8, 4, 2, 1])
    for (let i = 0; i < FRAMES; i += step) order.add(i);
  return [...order];
}

/**
 * Scrolling through the hero: the robot comes to the middle and turns to us in
 * front of the words, then we go into its visor, where the work begins. Like
 * React Bits' ScrollExpand, with the visor as the frame.
 *
 * It scrubs `.hero` (sticky inside `.hero-track`, see globals.css). Without
 * JavaScript or with reduced motion there is no extra scroll and no canvas.
 */
export function HeroEra({ words }: { words: readonly string[] }): ReactNode {
  const canvas = useRef<HTMLCanvasElement>(null);
  const allowed = useMotionAllowed();
  const introDone = useIntroDone();
  const pictures = useRef<(ImageBitmap | undefined)[]>([]);
  const redraw = useRef<() => void>(() => {});

  // The pictures, once the page itself has everything it needs.
  useEffect(() => {
    if (!allowed || !introDone) return;
    const { connection } = navigator as { connection?: { saveData?: boolean } };
    if (connection?.saveData) return;

    const stop = new AbortController();
    const small = window.innerWidth < 768;
    const load = async (i: number): Promise<void> => {
      const name = String(i).padStart(2, "0");
      const file = await fetch(`/hero/turn/${small ? "s" : "l"}-${name}.avif`, {
        signal: stop.signal,
      });
      if (!file.ok) return;
      const picture = await createImageBitmap(await file.blob());
      if (stop.signal.aborted) return picture.close();
      pictures.current[i] = picture;
      redraw.current();
    };
    const start = async (): Promise<void> => {
      // Phones get every other picture: half the download and memory.
      const queue = loadOrder().filter(
        (i) => !small || i % 2 === 0 || i === FRAMES - 1
      );
      const next = async (): Promise<void> => {
        for (let i = queue.shift(); i !== undefined; i = queue.shift())
          await load(i).catch(() => {});
      };
      await Promise.all([next(), next(), next(), next()]);
    };
    if (document.readyState === "complete") void start();
    else
      window.addEventListener("load", () => void start(), {
        once: true,
        signal: stop.signal,
      });
    return () => {
      stop.abort();
      for (const p of pictures.current) p?.close();
      pictures.current = [];
    };
  }, [allowed, introDone]);

  useEffect(() => {
    const el = canvas.current;
    const hero = el?.closest<HTMLElement>(".hero");
    const track = hero?.parentElement;
    const scene = hero?.querySelector<HTMLElement>(".hero-scene");
    const still = scene?.querySelector<HTMLImageElement>("img");
    const ctx = el?.getContext("2d");
    if (!allowed || !el || !hero || !track || !scene || !still || !ctx) return;

    let raf = 0;
    let shown = -1;
    let dirty = true;

    // The scroll while the hero holds. On a short screen the hero is taller than
    // the screen, and scrolls to its end first so its text can be read.
    const length = (): number =>
      Math.max(1, track.offsetHeight - hero.offsetHeight);
    const read = (): number => {
      const before = Math.max(0, hero.offsetHeight - window.innerHeight);
      return clamp((-track.getBoundingClientRect().top - before) / length());
    };

    const picture = (turn: number): ImageBitmap | undefined => {
      const all = pictures.current;
      const want = Math.round(turn * (FRAMES - 1));
      for (let off = 0; off < FRAMES; off++) {
        const found = all[want - off] ?? all[want + off];
        if (found) return found;
      }
      return undefined;
    };

    const draw = (p: number): void => {
      const vw = hero.clientWidth;
      const vh = window.innerHeight;
      // The stage is the part of the hero on screen while it holds.
      const top = hero.offsetHeight - vh;
      const into = during(p, TIMES.into);
      hero.style.setProperty("--leave", String(during(p, TIMES.leave)));
      hero.style.setProperty("--era", String(during(p, TIMES.era)));
      hero.style.setProperty("--into", String(into));
      hero.style.setProperty("--fill", String(during(p, TIMES.fill)));

      const moving = p * length() > DRIFT_ENDS;
      hero.toggleAttribute("data-moving", moving);
      const dpr = Math.min(window.devicePixelRatio, vw < 768 ? 2 : 1.5);
      const width = Math.round(vw * dpr);
      const height = Math.round(hero.offsetHeight * dpr);
      if (el.width !== width || el.height !== height) {
        el.width = width;
        el.height = height;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, hero.offsetHeight);
      if (!moving) return;

      // From the robot's place in the hero to the middle of the stage.
      const r = scene.offsetWidth;
      const t = during(p, TIMES.move);
      const from = {
        w: r * FRAME_PER_ROBOT,
        right: scene.offsetLeft + r,
        bottom: scene.offsetTop + scene.offsetHeight,
      };
      const wide = vw > vh;
      const toH = wide ? vh * 1.2 : Math.max(vh * 0.95, vw * 1.4);
      const frame = picture(during(p, TIMES.turn));
      const visor: Point = frame ? VISOR_FRONT : VISOR_SIDE;
      const aim = { x: vw / 2, y: top + vh * (wide ? 0.54 : 0.67) };
      const toW = toH / FRAME_RATIO;
      let w = mix(from.w, toW, t);
      let x = mix(from.right - from.w, aim.x - visor.x * toW, t);
      let y = mix(from.bottom - from.w * FRAME_RATIO, aim.y - visor.y * toH, t);

      // Into the visor: grow round its middle, which settles in the centre.
      if (into > 0) {
        const cover = Math.max(vw / (toW * 0.2), vh / (toH * 0.16));
        const s = Math.pow(cover, into);
        const cy = mix(aim.y, top + vh / 2, into);
        w *= s;
        x = aim.x - visor.x * w;
        y = cy - visor.y * w * FRAME_RATIO;
      }
      const h = w * FRAME_RATIO;
      ctx.imageSmoothingQuality = "high";
      if (frame)
        ctx.drawImage(
          frame,
          x + CROP.x * w,
          y + CROP.y * h,
          CROP.w * w,
          CROP.h * h
        );
      else {
        const sw = w / FRAME_PER_ROBOT;
        const sh = (sw * still.naturalHeight) / still.naturalWidth;
        ctx.drawImage(still, x + w - sw, y + h - sh, sw, sh);
      }
    };

    // Follows the scroll with a little give, so a touch flick looks as smooth
    // as the wheel.
    const tick = (): void => {
      raf = 0;
      const target = read();
      const next =
        shown < 0 || Math.abs(target - shown) < 0.0005
          ? target
          : mix(shown, target, 0.22);
      if (next === shown && !dirty) return;
      dirty = false;
      shown = next;
      draw(shown);
      if (shown !== target) raf = requestAnimationFrame(tick);
    };
    const kick = (): void => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const renew = (): void => {
      dirty = true;
      kick();
    };
    redraw.current = renew;
    renew();
    window.addEventListener("scroll", kick, { passive: true });
    const sizes = new ResizeObserver(renew);
    sizes.observe(hero);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", kick);
      sizes.disconnect();
      redraw.current = () => {};
      hero.removeAttribute("data-moving");
      for (const name of ["--leave", "--era", "--into", "--fill"])
        hero.style.removeProperty(name);
    };
  }, [allowed]);

  return (
    <>
      <div className="hero-glow glow-rise" aria-hidden="true" />
      <p className="hero-era">
        {words.map((word) => (
          <span key={word}>{word} </span>
        ))}
      </p>
      <canvas ref={canvas} className="hero-turn" aria-hidden="true" />
      <div className="hero-fill" aria-hidden="true" />
    </>
  );
}
