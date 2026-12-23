"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";

import { STRIKES } from "./hero-art";
import type { Dictionary } from "@/app/[lang]/dictionaries";

/** The pen's tip in hand.webp, as a share of its width and height. */
const TIP = { x: 0.055, y: 0.238 };
/** Scroll spent on each kind of mark: getting the pen there, then drawing it. */
const PACE = {
  strike: { reach: 0.5, draw: 0.6 },
  word: { reach: 0.4, draw: 1.1 },
} as const;
/** How far past either end of a mark the uncovering runs, as a share of it. */
const OVER = 0.06;

type Kind = keyof typeof PACE;
/** Scroll after the last word: the hand leaves, the list stays. */
const REST = 0.9;
/** How far the wrist swings around the tip, in degrees, left and right. */
const SWING = { left: -9, right: 11 };

const clamp = (v: number): number => Math.min(1, Math.max(0, v));
const ease = (t: number): number => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** The stroke's box in the path's coordinates: x, y, width, height. */
const STROKE = [-30, 85, 1060, 105] as const;
/** Its corner points (not the round cap), to find the middle of the ink under the pen. */
const OUTLINE = [
  ...(STRIKES[0] ?? "").matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g),
].map((m) => [
  (Number(m[1]) - STROKE[0]) / STROKE[2],
  (Number(m[2]) - STROKE[1]) / STROKE[3],
]) as [number, number][];
const INK = Array.from({ length: 41 }, (_, i) => {
  const near = OUTLINE.filter(([x]) => Math.abs(x - i / 40) < 0.03).map(
    ([, y]) => y
  );
  return near.length ? (Math.min(...near) + Math.max(...near)) / 2 : 0.5;
});
/** Height of the ink's middle at a share of the stroke's length, 0 to 1. */
function inkAt(share: number): number {
  const at = clamp(share) * (INK.length - 1);
  const i = Math.min(Math.floor(at), INK.length - 2);
  return mix(INK[i] ?? 0.5, INK[i + 1] ?? 0.5, at - i);
}

type Mark = {
  el: HTMLElement;
  kind: Kind;
  flip: boolean;
  /** When it starts, in scroll units. */
  at: number;
  x: number;
  y: number;
  w: number;
  h: number;
};

/**
 * The list and the robot's hand. Scrolling moves the hand from line to line and
 * uncovers each pen mark right under the tip, so it also runs backwards. The
 * wrist swings with every stroke, and the hand lifts off between lines.
 * Server-rendered with everything already crossed out (see "to-do" in
 * globals.css for when it stays that way).
 */
export function TodoStage({
  copy: c,
}: {
  copy: Dictionary["home"]["todo"];
}): ReactNode {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const hand = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const [t, s, h] = [track.current, stage.current, hand.current];
    if (!t || !s || !h) return;
    const marks = [...s.querySelectorAll<HTMLElement>("[data-pen]")];
    let lines: Mark[] = [];
    let length = 0;
    let frame = 0;

    const draw = (): void => {
      frame = 0;
      if (!lines.length) return;
      const travel = t.offsetHeight - s.offsetHeight;
      const top = Math.min(0, window.innerHeight - s.offsetHeight);
      const p = clamp((top - t.getBoundingClientRect().top) / travel);
      const now = p * (length + REST);

      for (const l of lines) {
        const { reach, draw: time } = PACE[l.kind];
        const done = ease(clamp((now - l.at - reach) / time));
        const left = 100 - mix(-OVER, 1 + OVER, done) * 100;
        l.el.style.clipPath = done === 1 ? "" : `inset(-40% ${left}% -40% -5%)`;
      }

      // Where the tip is on a mark, 0 to 1: always at the edge of the ink.
      const on = (l: Mark, done: number) => {
        const share = mix(-OVER, 1 + OVER, done);
        const ink = inkAt(share);
        const wave = 0.5 + Math.sin(done * Math.PI * 14) * 0.25;
        const deep = l.kind === "word" ? wave : l.flip ? 1 - ink : ink;
        return {
          x: l.x + l.w * share,
          y: l.y + l.h * deep,
          turn: mix(SWING.left, SWING.right, done),
        };
      };
      // Waits outside the bottom right corner, and goes back there.
      const away = {
        x: s.offsetWidth * 1.02,
        y: s.offsetHeight * 0.94,
        turn: SWING.right,
      };
      const i = lines.findLastIndex((l) => now >= l.at);
      const line = now < length ? lines[i] : undefined;
      const last = line ? lines[i - 1] : lines.at(-1);
      const from = last ? on(last, 1) : away;

      const pace = line ? PACE[line.kind] : { reach: REST * 0.7, draw: 1 };
      const since = now - (line ? line.at : length);

      const go = ease(clamp(since / pace.reach));
      const pen = line ? ease(clamp((since - pace.reach) / pace.draw)) : 0;
      // A lift towards the reader on the way to the next line.
      const hop = Math.sin(go * Math.PI);
      const word = line?.kind === "word";
      const to = line ? on(line, pen) : away;
      const x = mix(from.x, to.x, go);
      const y = mix(from.y, to.y, go) - hop * h.offsetWidth * 0.11;
      const turn =
        mix(from.turn, to.turn, go) +
        hop * 8 +
        (word ? Math.sin(pen * Math.PI * 14) * 3 : 0);
      h.style.transform = `translate(${x - h.offsetWidth * TIP.x}px, ${y - h.offsetHeight * TIP.y}px) rotate(${turn}deg) scale(${1 + hop * 0.08})`;
    };
    const queue = (): void => {
      frame ||= requestAnimationFrame(draw);
    };

    const measure = (): void => {
      s.style.setProperty("--sheet-h", `${s.offsetHeight}px`);
      // display: none in the stylesheet means: leave the finished list alone.
      const live = h.offsetWidth > 0;
      const box = s.getBoundingClientRect();
      length = 0;
      lines = [];
      for (const el of live ? marks : []) {
        const m = el.getBoundingClientRect();
        const kind = el.dataset.pen as Kind;
        lines.push({
          el,
          kind,
          flip: el.dataset.flip !== undefined,
          at: length,
          x: m.left - box.left,
          y: m.top - box.top,
          w: m.width,
          h: m.height,
        });
        length += PACE[kind].reach + PACE[kind].draw;
      }
      if (!live) marks.forEach((m) => (m.style.clipPath = ""));
      draw();
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(s);
    sizes.observe(h);
    window.addEventListener("scroll", queue, { passive: true });
    return () => {
      sizes.disconnect();
      window.removeEventListener("scroll", queue);
      cancelAnimationFrame(frame);
      marks.forEach((m) => (m.style.clipPath = ""));
    };
  }, []);

  return (
    <div ref={track} className="todo">
      <div
        ref={stage}
        className="todo-stage relative flex min-h-svh flex-col overflow-clip px-5 pt-20 pb-6 sm:px-10 sm:pb-8"
      >
        <h2
          id="ai-title"
          className="text-[min(12.4vw,12svh)] leading-[0.92] font-black tracking-[-0.04em] whitespace-nowrap"
        >
          <del className="relative inline-block no-underline">
            {c.wrong}
            <Strike />
          </del>{" "}
          {c.rest}{" "}
          <ins className="font-hand text-mark mt-[0.1em] block w-fit origin-left -rotate-3 text-[0.95em] leading-[0.8] font-normal tracking-normal no-underline">
            {c.right}
          </ins>
        </h2>
        <p className="mt-5 max-w-[34rem] text-[clamp(1rem,1.5vw,1.375rem)] leading-[1.35] font-medium">
          {c.body}
        </p>
        <ol className="mt-auto pt-6">
          {c.tasks.map((task, i) => (
            <li
              key={task.title}
              className="border-line grid gap-x-10 border-t py-[min(0.6rem,1.1svh)] sm:grid-cols-[minmax(0,1.3fr)_1fr] sm:items-baseline"
            >
              <span className="text-[clamp(1.5rem,min(5.4vw,5svh),4rem)] leading-[1.05] font-black tracking-[-0.03em] whitespace-nowrap">
                <span className="relative inline-block">
                  {task.title}
                  <Strike pen flip={i % 2 === 1} />
                </span>
              </span>
              <span className="text-[16px] leading-[1.35] font-medium">
                {task.detail}
              </span>
            </li>
          ))}
        </ol>
        <div className="border-line mt-1 flex flex-wrap items-end justify-between gap-x-10 gap-y-2 border-t pt-3">
          <p className="font-hand text-mark text-[clamp(2.75rem,min(7vw,9svh),6rem)] leading-[0.85]">
            <span data-pen="word" className="inline-block pr-[0.1em]">
              {c.done}
            </span>
          </p>
          <p className="max-w-[26rem] text-[16px] leading-[1.35] font-medium">
            {c.note}
          </p>
        </div>
        <div
          ref={hand}
          aria-hidden="true"
          className="todo-hand pointer-events-none absolute top-0 left-0 origin-[5.5%_23.8%] will-change-transform"
        >
          <Image
            src="/ai/hand.webp"
            alt=""
            width={1100}
            height={1956}
            sizes="(min-width: 640px) 54rem, 136vw"
            className="h-auto w-full"
          />
        </div>
      </div>
    </div>
  );
}

function Strike({
  pen,
  flip,
}: {
  /** Drawn by the robot. */
  pen?: boolean;
  flip?: boolean;
}): ReactNode {
  return (
    <span
      data-flip={flip ? "" : undefined}
      data-pen={pen ? "strike" : undefined}
      aria-hidden="true"
      className="absolute top-[0.4em] -left-[0.12em] h-[0.3em] w-[calc(100%+0.24em)]"
    >
      <svg
        viewBox={STROKE.join(" ")}
        preserveAspectRatio="none"
        className={`block size-full overflow-visible ${flip ? "-scale-y-100" : ""}`}
      >
        <path d={STRIKES[0]} fill="var(--strike)" />
      </svg>
    </span>
  );
}
