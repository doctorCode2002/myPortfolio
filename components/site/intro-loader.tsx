"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { Barcode } from "./barcode";
import { INTRO_SEEN_KEY } from "./intro-script";
import { INTRO_DONE_EVENT } from "./intro-state";

/** Centre line of public/intro/chrome.webp, projected with its Blender camera. */
const CHROME_PATH =
  "M356.1 671.7L355.3 640.5L354.7 609.4L354.4 578.5L354.4 547.8L354.8 517.3L355.5 487.0L356.8 456.9L359.3 427.5L364.3 400.2L373.7 379.3L388.5 370.7L406.9 377.3L425.6 395.5L442.8 419.4L458.8 445.2L474.3 471.5L490.2 496.8L506.8 517.8L523.4 528.2L537.5 523.1L547.5 504.4L554.1 478.6L559.1 450.8L563.9 422.8L569.5 395.9L577.1 372.6L588.2 358.5L602.3 359.0L616.7 374.0L629.2 397.6L639.8 424.7L649.5 452.7L659.3 480.8L670.2 508.7L682.9 535.5L698.7 559.5L718.1 577.5L739.9 585.7L761.1 582.2L778.6 568.3L790.9 547.5L798.6 522.8L802.3 496.4L802.4 469.3L798.5 442.1L790.6 415.2L779.3 388.9L765.7 363.5L750.1 339.1L732.6 315.9L713.4 294.1L692.5 273.9L670.2 255.3L646.6 238.6L621.7 223.8L595.9 211.1L569.3 200.6L542.0 192.4L514.3 186.5L486.3 183.0L458.3 182.0L430.5 183.5L403.0 187.5L376.1 194.0L350.0 202.9L324.9 214.4L301.1 228.2L278.6 244.4L257.8 262.7L238.7 283.2L221.7 305.6L206.7 329.8L194.1 355.6L183.9 382.7L176.2 411.1L171.2 440.4L168.9 470.4L169.2 500.8L172.4 531.4L178.2 561.9L186.8 592.0L197.9 621.4L211.6 649.9L227.7 677.2L246.1 703.1L266.5 727.2L288.8 749.5L312.8 769.7L338.3 787.7L364.9 803.2L392.6 816.2L420.9 826.5L449.7 834.2L478.7 839.1L507.7 841.3L536.3 840.6L564.4 837.3L591.8 831.4L618.4 823.4L640.8 815.7";

/** The empty spot inside the ring the camera aims for, as shares of the image. */
const GAP = { x: 0.415, y: 0.66 };
/** `uncoverAt`: exit progress at which the page shows, so its reveals can begin. */
const FLY = { ms: 1200, uncoverAt: 0.45, create: createFlight };
/** For visitors who asked for less motion: same drawing, no camera move. */
const FADE = { ms: 600, uncoverAt: 0.1, create: createFade };
/** The brand's slide counter: small squares, three per row. */
const SQUARES = 6;

/**
 * Pending "release the page" from an unmount. Deferred one tick so React's
 * dev-mode effect double-run (mount → cleanup → mount) cancels it instead of
 * ending the intro early; a real unmount still unlocks the page.
 */
let pendingRelease: ReturnType<typeof setTimeout> | null = null;

const seg = (t: number, a: number, b: number): number =>
  Math.min(1, Math.max(0, (t - a) / (b - a)));

function part<T extends Element>(root: Element, name: string): T {
  const el = root.querySelector<T>(`[data-part="${name}"]`);
  if (!el) throw new Error(`Intro is missing "${name}"`);
  return el;
}

/** Fly through the gap under the M, 0..1, while the page opens behind it. */
function createFlight(root: HTMLElement): (q: number) => void {
  const sky = part<HTMLElement>(root, "sky");
  const logo = part<HTMLElement>(root, "logo");
  const art = part<SVGElement>(root, "art");
  const spark = part<SVGElement>(root, "spark");
  const frame = part<HTMLElement>(root, "frame");
  part<SVGElement>(root, "ghost").style.opacity = "0";
  art.removeAttribute("mask");

  return (q) => {
    const x = seg(q, 0.16, 1);
    const zoom = x ** 3;
    spark.style.opacity = String(1 - seg(q, 0, 0.18));
    logo.style.transform = `rotate(${zoom * -24}deg) scale(${1 + zoom * 26})`;
    logo.style.opacity = String(1 - seg(x, 0.8, 0.98));
    frame.style.opacity = String(1 - seg(x, 0, 0.35));
    if (x <= 0) return;
    const { innerWidth: w, innerHeight: h } = window;
    const cx = w / 2 + (GAP.x - 0.5) * logo.offsetWidth;
    const cy = h / 2 + (GAP.y - 0.5) * logo.offsetWidth;
    const r = zoom * Math.hypot(w, h) * 1.15;
    sky.style.maskImage = `radial-gradient(circle at ${cx}px ${cy}px, transparent ${r}px, #000 ${r * 1.12 + 1}px)`;
  };
}

function createFade(root: HTMLElement): (q: number) => void {
  return (q) => {
    root.style.opacity = String(1 - q);
  };
}

/**
 * The chrome logo draws itself as the page downloads, then the camera flies
 * through it into the page. The drawing belongs to the inline script in
 * intro-script.ts, which starts before this component has even loaded.
 *
 * The page underneath is fully server-rendered and painted the whole time, the
 * intro only covers it, so it never delays what search engines and Core Web
 * Vitals see.
 */
export function IntroLoader({
  label,
  name,
  year,
}: {
  label: string;
  name: string;
  year: string;
}): ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (pendingRelease) {
      clearTimeout(pendingRelease);
      pendingRelease = null;
    }
    const html = document.documentElement;
    const root = rootRef.current;
    const intro = window.__intro;
    if (!root || !intro || !html.hasAttribute("data-intro")) {
      setDone(true);
      return;
    }

    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      /* fine: it just plays again next time */
    }

    let raf = 0;
    let uncovered = false;
    const uncover = (): void => {
      if (uncovered) return;
      uncovered = true;
      html.removeAttribute("data-intro");
      window.dispatchEvent(new Event(INTRO_DONE_EVENT));
    };

    const leave = (): void => {
      // CSS shows the overlay only while <html data-intro> is set, and that
      // goes before the exit has finished. Pin it until the end.
      root.style.display = "block";
      const { ms, uncoverAt, create } =
        html.dataset.motion === "off" ? FADE : FLY;
      const exit = create(root);
      let last = 0;
      let q = 0;
      const tick = (now: number): void => {
        q = Math.min(1, q + (last ? Math.min(now - last, 100) : 0) / ms);
        last = now;
        exit(q);
        if (q >= uncoverAt) uncover();
        if (q >= 1) setDone(true);
        else raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    intro.app = true;
    if (intro.drawn) leave();
    else intro.onDrawn = leave;

    return () => {
      intro.onDrawn = null;
      cancelAnimationFrame(raf);
      // Never leave the page locked if this unmounts mid-run.
      pendingRelease = setTimeout(() => {
        pendingRelease = null;
        uncover();
      }, 0);
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label={label}
      // The inline script has already written its progress here.
      suppressHydrationWarning
      className="intro-loader font-brand fixed inset-0 z-[9800] overflow-hidden text-white"
    >
      <div
        data-part="sky"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 70% at 50% 118%, #6d70ff 0, var(--pen) 38%, transparent 100%), linear-gradient(var(--ink) 30%, #14166e 100%)",
        }}
      />
      <div
        data-part="logo"
        aria-hidden="true"
        className="intro-logo absolute top-1/2 left-1/2 aspect-square w-[min(88vw,78svh)] -translate-x-1/2 -translate-y-1/2"
        style={{ transformOrigin: `${GAP.x * 100}% ${GAP.y * 100}%` }}
      >
        <svg viewBox="0 0 1000 1000" className="size-full overflow-visible">
          <mask
            id="intro-chrome"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="1000"
            height="1000"
          >
            <path
              data-part="pen"
              className="intro-pen"
              d={CHROME_PATH}
              pathLength={1}
              fill="none"
              stroke="#fff"
              strokeWidth={112}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
          <radialGradient id="intro-spark">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".25" stopColor="#b9bbff" stopOpacity=".9" />
            <stop offset="1" stopColor="#2b2ff0" stopOpacity="0" />
          </radialGradient>
          <path
            data-part="ghost"
            d={CHROME_PATH}
            fill="none"
            stroke="#fff"
            strokeOpacity={0.2}
            strokeWidth={1.5}
          />
          {/* No href here: the script adds it, so visits without the intro
              never download the artwork. */}
          <image
            data-part="art"
            suppressHydrationWarning
            width="1000"
            height="1000"
            mask="url(#intro-chrome)"
          />
          <g data-part="spark" className="intro-spark">
            <circle r="120" fill="url(#intro-spark)" />
          </g>
        </svg>
      </div>
      <div
        data-part="frame"
        aria-hidden="true"
        className="absolute inset-x-5 inset-y-6 flex flex-col justify-between text-[15px] font-medium sm:inset-x-10 sm:inset-y-8 sm:text-[17px]"
      >
        <div className="flex justify-between">
          <span>{name}</span>
          {/* The script corrects this to the visitor's own year. */}
          <span data-part="year" suppressHydrationWarning>
            {year}
          </span>
        </div>
        <div className="flex items-end justify-between">
          <div className="grid w-max grid-cols-3 gap-1">
            {Array.from({ length: SQUARES }, (_, i) => (
              <span
                key={i}
                className="intro-square size-2.5 bg-current"
                style={{ "--at": i / SQUARES } as CSSProperties}
              />
            ))}
          </div>
          <div className="relative">
            <Barcode className="h-9 opacity-20 sm:h-11" />
            <Barcode className="intro-barcode absolute inset-0 h-9 sm:h-11" />
          </div>
        </div>
      </div>
    </div>
  );
}
