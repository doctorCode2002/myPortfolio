"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { isMotionAllowed } from "@/lib/motion";

/**
 * The human hand is made of pen dots, the robot's of code. Lightest first; a
 * number is a dot's radius as a share of a cell, a string is typed.
 */
const HUMAN = [0.13, 0.19, 0.26, 0.33, 0.4, 0.47] as const;
const ROBOT = [".", ":", "/", "+", "0", "#"] as const;
const LEVELS = HUMAN.length;

/**
 * Pictures in public/contact, cut so the fingertip touches the inner edge.
 * `tip` is how far down the picture it is.
 */
const HANDS = [
  { src: "/contact/human.webp", tip: 0.473, side: -1 },
  { src: "/contact/robot.webp", tip: 0.309, side: 1 },
] as const;

/** Where the fingertips meet, as a share of the height. */
const MEET = 0.42;
/** How far apart the hands start, as a share of the width. */
const APART = 0.2;
/** The wave that runs back through both hands when they touch. */
const WAVE_MS = 1500;

type Picture = {
  width: number;
  height: number;
  /** Red is brightness, alpha is the outline. */
  data: Uint8ClampedArray;
};

async function load(src: string): Promise<Picture> {
  const image = new Image();
  image.src = src;
  await image.decode();
  const c = document.createElement("canvas");
  c.width = image.naturalWidth;
  c.height = image.naturalHeight;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("no canvas");
  ctx.drawImage(image, 0, 0);
  const { data } = ctx.getImageData(0, 0, c.width, c.height);
  return { width: c.width, height: c.height, data };
}

/**
 * Two hands typed out in characters. They reach for each other as the page
 * scrolls, and light up when they touch. The grid stays still and the hands move
 * behind it, so the characters change the way they do in a terminal.
 */
export function ReachingHands(): ReactNode {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = !isMotionAllowed();
    let pictures: Picture[] = [];
    let sprites: HTMLCanvasElement | null = null;
    let wide = 0;
    let high = 0;
    let cellW = 0;
    let cellH = 0;
    let frame = 0;
    let touchedAt = 0;
    let pointer: { x: number; y: number } | null = null;
    let gone = false;

    const measure = (): void => {
      wide = canvas.clientWidth;
      high = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(wide * dpr);
      canvas.height = Math.round(high * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cellW = Math.min(11, Math.max(5, wide / 130));
      cellH = cellW * 1.5;

      // Every character once, so a frame only copies pictures.
      sprites = document.createElement("canvas");
      sprites.width = Math.ceil(cellW * dpr) * LEVELS;
      sprites.height = Math.ceil(cellH * dpr) * 2;
      const s = sprites.getContext("2d");
      if (!s) return;
      const w = Math.ceil(cellW * dpr);
      const h = Math.ceil(cellH * dpr);
      const style = getComputedStyle(canvas);
      s.fillStyle = style.color;
      s.font = `600 ${h * 0.92}px ${style.fontFamily}`;
      s.textAlign = "center";
      s.textBaseline = "middle";
      for (let i = 0; i < LEVELS; i++) {
        const x = i * w + w / 2;
        s.beginPath();
        s.arc(x, h / 2, (HUMAN[i] ?? 0) * w, 0, Math.PI * 2);
        s.fill();
        s.fillText(ROBOT[i] ?? "", x, h * 1.5);
      }
    };

    const draw = (now: number): void => {
      frame = 0;
      if (!sprites || pictures.length < 2) return;
      const box = canvas.getBoundingClientRect();
      const half = window.innerHeight / 2;
      if (box.bottom < 0 || box.top > window.innerHeight) return;

      // 0 as the hands come in from below, 1 when they are mid-screen.
      const far = (box.top + high / 2 - half) / (half + high / 2);
      const apart = still ? 0 : Math.min(1, Math.max(0, far)) ** 1.2;
      if (apart === 0) touchedAt ||= now;
      else if (apart > 0.12) touchedAt = 0;
      const wave = touchedAt ? (now - touchedAt) / WAVE_MS : 1;
      const waving = !still && wave < 1;
      const reach = Math.hypot(wide / 2, high / 2);

      ctx.clearRect(0, 0, wide, high);
      const cols = Math.ceil(wide / 2 / cellW);
      const rows = Math.ceil(high / cellH);
      const sw = sprites.width / LEVELS;
      const sh = sprites.height / 2;

      HANDS.forEach(({ tip, side }, hand) => {
        const p = pictures[hand];
        if (!p) return;
        // Big enough to fill its half, or the height on narrow screens.
        const scale = Math.max(wide / 2 / p.width, high / p.height / 1.18);
        const shift = apart * APART * wide - cellW * 0.6;
        for (let row = 0; row < rows; row++) {
          const y = (row + 0.5) * cellH;
          const py = Math.floor((y - high * MEET) / scale + p.height * tip);
          if (py < 0 || py >= p.height) continue;
          for (let col = 0; col < cols; col++) {
            // Away from the middle, in pixels.
            const d = (col + 0.5) * cellW;
            const along = Math.floor((d - shift) / scale);
            if (along < 0 || along >= p.width) continue;
            const px = side < 0 ? p.width - 1 - along : along;
            const at = (py * p.width + px) * 4;
            if ((p.data[at + 3] ?? 0) < 128) continue;

            const x = wide / 2 + side * d;
            let light = (p.data[at] ?? 0) / 255;
            if (waving) {
              const from = Math.hypot(d, y - high * MEET) / reach;
              const near = 1 - Math.abs(from - wave * 1.15) / 0.14;
              if (near > 0) light += near * (1.1 - wave * 0.5);
            }
            if (pointer) {
              const near = 1 - Math.hypot(x - pointer.x, y - pointer.y) / 110;
              if (near > 0) light += near * 0.7;
            }
            const level = Math.min(LEVELS - 1, Math.floor(light * LEVELS));
            ctx.drawImage(
              sprites as HTMLCanvasElement,
              level * sw,
              hand * sh,
              sw,
              sh,
              x - cellW / 2,
              y - cellH / 2,
              cellW,
              cellH
            );
          }
        }
      });
      if (waving) queue();
    };
    const queue = (): void => {
      frame ||= requestAnimationFrame(draw);
    };
    const onPointer = (e: PointerEvent): void => {
      if (e.pointerType !== "mouse" || still) return;
      const box = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
      queue();
    };
    const onLeave = (): void => {
      pointer = null;
      queue();
    };

    const sizes = new ResizeObserver(() => {
      measure();
      queue();
    });
    // The pictures are far down the page: fetch them when they are close.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        void Promise.all([
          ...HANDS.map((h) => load(h.src)),
          // Not preloaded, and a canvas alone does not make the browser wait.
          document.fonts
            .load(`600 16px ${getComputedStyle(canvas).fontFamily}`)
            .catch(() => []),
        ]).then(
          (all) => {
            if (gone) return;
            pictures = all.filter((p): p is Picture => "data" in p);
            sizes.observe(canvas);
          },
          // Decoration only: the section reads the same without it.
          () => undefined
        );
      },
      { rootMargin: "150% 0px" }
    );
    near.observe(canvas);
    window.addEventListener("scroll", queue, { passive: true });
    canvas.addEventListener("pointermove", onPointer);
    canvas.addEventListener("pointerleave", onLeave);
    return () => {
      gone = true;
      near.disconnect();
      sizes.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      canvas.removeEventListener("pointermove", onPointer);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="hands font-mono" />;
}
