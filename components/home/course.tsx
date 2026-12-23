"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";

import { chromeLine, type ChromeLine } from "./chrome-line";
import { QuoteSlip } from "./quote-slip";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { EMAIL } from "@/lib/content/contact";

/** How far across the screen the pen is while the page scrolls. */
const PEN_AT = 0.62;
/** Page scroll for each pixel the track moves. */
const PACE = 0.62;
const SMOOTHING = 36;
/** Points measured along the line. */
const STEPS = 600;

/** Half the thickness of the chrome line, as a share of the screen height. */
const RADIUS = 0.015;

const LOGOS: Record<string, string> = {
  HTML: "/logos/html.svg",
  CSS: "/logos/css.svg",
  JavaScript: "/logos/javascript.svg",
  React: "/logos/react.svg",
  Git: "/logos/git.svg",
};
/** AI has no logo of its own, so the robot from the hero stands in. */
const ROBOT = "/hero/robot.webp";

const TILTS = [-2, 1.5, -1];

const clamp = (v: number, low = 0, high = 1): number =>
  Math.min(high, Math.max(low, v));

type Stop = { left: number; right: number; y: number; loop: boolean };

/** A cubic curve: start, two handles, end. */
type Curve = [
  x1: number,
  y1: number,
  hx1: number,
  hy1: number,
  hx2: number,
  hy2: number,
  x2: number,
  y2: number,
];

/** One line through every stop: under the words, with a pen loop between them. */
function lineThrough(stops: Stop[], size: number): Curve[] {
  const curves: Curve[] = [];
  let x = -40;
  let y = (stops[0]?.y ?? 0) + size * 0.4;
  const curve = (...c: [number, number, number, number, number, number]) => {
    curves.push([x, y, ...c]);
    [, , , , x, y] = c;
  };
  // Level at both ends.
  const go = (x2: number, y2: number): void => {
    const k = (x2 - x) * 0.45;
    curve(x + k, y, x2 - k, y2, x2, y2);
  };

  for (const s of stops) {
    if (s.loop) {
      const gap = s.left - x;
      const r = Math.min(size, gap * 0.26);
      const q = r * 0.55;
      const cx = x + gap / 2;
      const low = (y + s.y) / 2 + r * 0.2;
      const mid = low - r;
      const top = mid - r;
      go(cx, low);
      curve(cx + q, low, cx + r, mid + q, cx + r, mid);
      curve(cx + r, mid - q, cx + q, top, cx, top);
      curve(cx - q, top, cx - r, mid - q, cx - r, mid);
      // Leaves a little further on, the way a hand does.
      curve(cx - r, mid + q, cx - q * 0.4, low, cx + r * 0.5, low);
    }
    go(s.left, s.y);
    const sag = Math.min(size * 0.16, (s.right - s.left) * 0.03);
    go((s.left + s.right) / 2, s.y + sag);
    go(s.right, s.y - sag);
  }
  return curves;
}

/** Points along the curves, about 6 px apart: x, y, length so far. */
function pointsOn(curves: Curve[]): [number, number, number][] {
  let path: [number, number][] = [];
  for (const [x1, y1, hx1, hy1, hx2, hy2, x2, y2] of curves) {
    const n = Math.max(12, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 6));
    for (let i = path.length ? 1 : 0; i <= n; i++) {
      const t = i / n;
      const u = 1 - t;
      const at = (a: number, b: number, c: number, d: number): number =>
        a * u ** 3 + 3 * b * u * u * t + 3 * c * u * t * t + d * t ** 3;
      path.push([at(x1, hx1, hx2, x2), at(y1, hy1, hy2, y2)]);
    }
  }
  // Rounds the bends where two curves meet, so the line looks bent, not folded.
  for (let pass = 0; pass < SMOOTHING; pass++) {
    path = path.map((p, i) => {
      const a = path[i - 1];
      const b = path[i + 1];
      if (!a || !b) return p;
      return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4];
    });
  }
  let length = 0;
  return path.map(([x, y], i) => {
    const last = path[i - 1];
    if (last) length += Math.hypot(x - last[0], y - last[1]);
    return [x, y, length];
  });
}

/**
 * The course, read sideways: the stage holds while the page scrolls, the track
 * moves left and one pen line is drawn through it, stop by stop. Layout is in
 * globals.css under "course". Without JavaScript, with reduced motion or on a
 * very short screen it is an ordinary column, and nothing here runs.
 */
export function Course({
  copy: c,
  quotes,
  id,
}: {
  copy: Dictionary["home"]["mentoring"];
  quotes: { id: string; name: string; role: string; quote: string }[];
  id: string;
}): ReactNode {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const layer = useRef<SVGGElement>(null);
  const line = useRef<SVGPathElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const r = root.current;
    const s = stage.current;
    const t = track.current;
    const g = layer.current;
    const p = line.current;
    const cv = canvas.current;
    if (!r || !s || !t || !g || !p || !cv) return;

    const notes = [...t.querySelectorAll<HTMLElement>("[data-note]")];
    const logos = [...t.querySelectorAll<HTMLElement>("[data-logo]")];
    let chrome: ChromeLine | null = null;
    let points: [number, number, number][] = [];
    let total = 0;
    let run = 0;
    /** Track position for each point along the line. */
    let shifts: number[] = [];
    /** Share of the line at which each note starts to be written. */
    let starts: number[] = [];
    /** The same for each logo. */
    let pops: number[] = [];
    let frame = 0;

    const draw = (): void => {
      frame = 0;
      if (!run) return;
      const done = clamp(-r.getBoundingClientRect().top / run);
      const at = done * STEPS;
      const i = Math.min(Math.floor(at), STEPS - 1);
      const a = shifts[i] ?? 0;
      const x = a + ((shifts[i + 1] ?? a) - a) * (at - i);
      t.style.transform = `translate3d(${-x}px, 0, 0)`;
      if (chrome) chrome.draw(x, total * done);
      else {
        g.setAttribute("transform", `translate(${-x} 0)`);
        p.style.strokeDashoffset = String(1 - done);
      }
      logos.forEach((logo, n) => {
        logo.toggleAttribute("data-on", done >= (pops[n] ?? 0));
      });
      notes.forEach((note, n) => {
        const part = clamp((done - (starts[n] ?? 0)) / 0.035);
        note.style.clipPath =
          part === 1 ? "" : `inset(-20% ${110 - part * 120}% -20% -10%)`;
      });
    };
    const queue = (): void => {
      frame ||= requestAnimationFrame(draw);
    };

    const measure = (): void => {
      const sideways = getComputedStyle(t).flexDirection === "row";
      if (!sideways) {
        run = 0;
        t.style.transform = "";
        notes.forEach((note) => (note.style.clipPath = ""));
        return;
      }
      const box = t.getBoundingClientRect();
      const wide = s.offsetWidth;
      const max = t.offsetWidth - wide;
      const stops = [...t.querySelectorAll<HTMLElement>("[data-stop]")].map(
        (el): Stop => {
          const b = el.getBoundingClientRect();
          const size = parseFloat(getComputedStyle(el).fontSize);
          const behind = el.dataset.stop === "behind";
          return {
            left: b.left - box.left - (behind ? 0 : size * 0.05),
            right: b.right - box.left + (behind ? 0 : size * 0.05),
            // Just under the letters, or behind the middle of a slip.
            y:
              b.top -
              box.top +
              b.height * (behind ? 0.5 : 1) +
              (el.dataset.stop === "text" ? size : 0),
            loop: el.dataset.stop === "loop",
          };
        }
      );
      points = pointsOn(lineThrough(stops, Math.min(wide, box.height) * 0.1));
      total = points.at(-1)?.[2] ?? 0;
      p.setAttribute(
        "d",
        `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`
      );
      chrome?.set(points);

      // The track follows the pen. Averaged, so that it glides through the
      // loops, and never backwards.
      let near = 0;
      const xs = Array.from({ length: STEPS + 1 }, (_, i) => {
        const at = (total * i) / STEPS;
        while (near < points.length - 1 && (points[near]?.[2] ?? 0) < at)
          near++;
        return points[near]?.[0] ?? 0;
      });
      const reach = Math.ceil(((wide * 0.35) / total) * STEPS);
      let last = 0;
      const follow = xs.map((_, i) => {
        const around = xs.slice(Math.max(0, i - reach), i + reach + 1);
        const mean = around.reduce((sum, v) => sum + v, 0) / around.length;
        last = Math.max(last, mean - wide * PEN_AT);
        return last;
      });
      const end = follow.at(-1) || 1;
      shifts = follow.map((v) => (v / end) * max);
      const reached = (el: Element | null | undefined, share: number) => {
        const b = el?.getBoundingClientRect();
        if (!b) return 0;
        const from = b.left - box.left + b.width * share;
        return xs.findIndex((v) => v >= from) / STEPS;
      };
      starts = notes.map((note) =>
        reached(note.parentElement?.querySelector("[data-stop]"), 0)
      );
      pops = logos.map((logo) => reached(logo, 0.35));

      run = max * PACE;
      r.style.setProperty("--run", `${run}px`);
      draw();
    };

    // Tabbing to a link further along: scroll the page until it is on screen.
    const onFocus = (e: FocusEvent): void => {
      const link = e.target as HTMLElement;
      if (!run || !link.matches(":focus-visible")) return;
      const b = link.getBoundingClientRect();
      const x = b.left - t.getBoundingClientRect().left + b.width / 2;
      const i = shifts.findIndex((v) => v >= x - s.offsetWidth / 2);
      const share = (i < 0 ? STEPS : i) / STEPS;
      window.scrollTo({
        top: r.getBoundingClientRect().top + window.scrollY + run * share,
        behavior: "instant",
      });
    };

    // Until the chrome is ready, or if it never is, the blue pen line shows.
    const plain = (): void => {
      chrome = null;
      s.removeAttribute("data-chrome");
      queue();
    };
    const ball = new window.Image();
    ball.onload = () => {
      chrome = chromeLine(cv, ball, RADIUS);
      if (!chrome) return;
      s.setAttribute("data-chrome", "");
      if (run) chrome.set(points);
      queue();
    };
    ball.src = "/ai/chrome.webp";
    cv.addEventListener("webglcontextlost", plain);

    const sizes = new ResizeObserver(measure);
    sizes.observe(s);
    sizes.observe(t);
    window.addEventListener("scroll", queue, { passive: true });
    t.addEventListener("focusin", onFocus);
    return () => {
      sizes.disconnect();
      window.removeEventListener("scroll", queue);
      t.removeEventListener("focusin", onFocus);
      cancelAnimationFrame(frame);
      ball.onload = null;
      cv.removeEventListener("webglcontextlost", plain);
      chrome?.dispose();
      s.removeAttribute("data-chrome");
      t.style.transform = "";
      notes.forEach((note) => (note.style.clipPath = ""));
    };
  }, []);

  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(c.subject)}`;
  return (
    <div ref={root} className="course">
      <div ref={stage} className="course-stage">
        <canvas ref={canvas} aria-hidden="true" className="course-chrome" />
        <svg aria-hidden="true" className="course-line">
          <g ref={layer}>
            <path
              ref={line}
              pathLength={1}
              strokeDasharray="1 2"
              fill="none"
              stroke="var(--strike)"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
        <div ref={track} className="course-track">
          <h2 id={id} className="course-title">
            <span data-stop="" className="inline-block">
              {c.title}
            </span>
          </h2>
          <p data-stop="text" className="course-body">
            {c.body}
          </p>
          <ol className="contents">
            {c.lessons.map((l) => (
              <li key={l.word} className="course-stop">
                <span data-stop="loop" className="course-word">
                  <Image
                    data-logo=""
                    src={LOGOS[l.word] ?? ROBOT}
                    alt=""
                    width={l.word in LOGOS ? 24 : 1500}
                    height={l.word in LOGOS ? 24 : 2039}
                    sizes="30vh"
                    unoptimized={l.word in LOGOS}
                    className="course-logo"
                  />
                  {l.word}
                </span>
                <span data-note="" className="course-note">
                  {l.note}
                </span>
              </li>
            ))}
          </ol>
          <ul className="contents">
            {quotes.map((q, i) => (
              <li
                key={q.id}
                data-stop="behind"
                style={{ rotate: `${TILTS[i % TILTS.length]}deg` }}
                className="course-slip theme-pen bg-background"
              >
                <figure className="flex flex-1 flex-col justify-between gap-8">
                  <QuoteSlip
                    size="small"
                    quote={q.quote}
                    mark={c.marks[q.id as keyof typeof c.marks]}
                  />
                  <figcaption className="text-[16px] leading-[1.45] font-medium">
                    <span className="block text-[22px] leading-[1.15] font-black tracking-[-0.015em]">
                      {q.name}
                    </span>
                    {q.role}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <div className="course-end">
            <h3 className="course-word">
              <span data-stop="loop" className="inline-block">
                {c.turn}
              </span>
            </h3>
            <a
              href={mail}
              className="bg-pen inline-block px-6 py-4 text-[clamp(1.125rem,1.6vw,1.5rem)] leading-none font-medium text-white hover:underline"
            >
              {c.ask}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
