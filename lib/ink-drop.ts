import { isMotionAllowed } from "@/lib/motion";

/**
 * The theme change: a drop of pen ink falls from the toggle, splashes and
 * floods the screen, and the new theme opens up inside it.
 *
 * It is a view transition. The new page is clipped to the inside of the splash
 * and a plain sheet of ink on top is clipped to the ring around it. Both clips
 * are polygons with a fixed number of points, so the browser can blend between
 * the keyframes. Without view transitions, or with reduced motion, the theme
 * just changes.
 */

type Point = readonly [number, number];

/** Milliseconds: the drop swells and falls, then the ink spreads. */
const FALL = 430;
const SPREAD = 1000;
/** The new page follows this long after the ink. */
const LAG = 210;
const FRAMES = 48;
const RIM = 168;
const SPOT = 10;

const clamp = (v: number): number => Math.min(1, Math.max(0, v));

/** Uneven fingers around the splash: how far each angle runs ahead. */
function fingers(count: number): number[] {
  const bumps = Array.from({ length: count }, (_, i) => ({
    at: ((i + Math.random() * 0.8) / count) * RIM,
    wide: 3 + Math.random() * 4,
    far: 0.1 + Math.random() * 0.42,
  }));
  return Array.from({ length: RIM }, (_, i) =>
    bumps.reduce((sum, b) => {
      const d = Math.abs(i - b.at);
      const gap = Math.min(d, RIM - d);
      return sum + b.far * Math.exp(-((gap / b.wide) ** 2));
    }, 0)
  );
}

function ring(
  [x, y]: Point,
  count: number,
  radius: (i: number, angle: number) => number
): Point[] {
  // One point more than needed, so the outline closes before moving on.
  return Array.from({ length: count + 1 }, (_, i) => {
    const angle = ((i % count) / count) * Math.PI * 2;
    const r = radius(i % count, angle);
    return [x + Math.sin(angle) * r, y - Math.cos(angle) * r] as const;
  });
}

const polygon = (points: Point[]): string =>
  `polygon(${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;

function splash(from: Point): { ink: string[]; page: string[] } {
  const [w, h] = [window.innerWidth, window.innerHeight];
  const land: Point = [from[0], Math.max(from[1] + 120, h * 0.42)];
  const drop = Math.min(22, 11 + w / 110);
  // Far enough to cover the corner furthest from where it lands.
  const reach =
    Math.hypot(Math.max(land[0], w - land[0]), Math.max(land[1], h - land[1])) *
    1.04;

  const outer = fingers(13);
  const inner = fingers(9);
  const spots = Array.from({ length: 11 }, (_, i) => ({
    angle: ((i + Math.random() * 0.7) / 11) * Math.PI * 2,
    far: reach * (0.14 + Math.random() * 0.3),
    size: drop * (0.25 + Math.random() * 0.75),
  }));

  // Bursts out, slows as it thins, then runs to the edges.
  const spread = (ms: number): number => {
    const t = clamp(ms / (SPREAD - LAG));
    return reach * (0.2 * (1 - (1 - t) ** 5) + 0.8 * t ** 2.1);
  };

  const ink: string[] = [];
  const page: string[] = [];
  for (let f = 0; f <= FRAMES; f++) {
    const ms = (f / FRAMES) * (FALL + SPREAD);
    const after = ms - FALL;
    const falling = clamp((ms - 130) / (FALL - 130)) ** 2;
    const at: Point = [
      from[0],
      from[1] + (land[1] - from[1]) * (after < 0 ? falling : 1),
    ];

    const r = after < 0 ? 0 : spread(after);
    const size = drop * clamp(ms / 130);
    const tail = after < 0 ? 0.35 + falling * 2.4 : 0;
    const blob = ring(at, RIM, (i, angle) => {
      const teardrop =
        size * (1 + tail * Math.max(0, Math.cos(angle)) ** 14 - tail * 0.06);
      return Math.max(teardrop, r * (1 + outer[i]!));
    });

    // Every shape starts and ends at this point of the outline, so the lines
    // between shapes run back over themselves and add no area.
    const start = blob[0]!;
    const thrown = 1 - (1 - clamp(after / 420)) ** 3;
    const drops = spots.flatMap((s) => {
      const d = drop + s.far * thrown;
      // Gone once the ink has run over it.
      const left = after <= 0 ? 0 : clamp((d * 1.25 - r) / (d * 0.25));
      const c: Point = [
        at[0] + Math.sin(s.angle) * d,
        at[1] - Math.cos(s.angle) * d,
      ];
      return [start, ...ring(c, SPOT, () => s.size * left)];
    });

    const open = spread(after - LAG);
    const hole = (extra: number): Point[] =>
      ring(at, RIM, (i) => (open ? open * (1 + inner[i]! * 0.6) + extra : 0));

    // The hole runs the other way round, which cuts it out of the ink.
    ink.push(polygon([...blob, ...drops, start, ...hole(0).reverse(), start]));
    page.push(polygon(hole(2)));
  }
  return { ink, page };
}

let running: ViewTransition | undefined;

export function withInkDrop(from: Element, change: () => void): void {
  if (!("startViewTransition" in document) || !isMotionAllowed()) {
    change();
    return;
  }
  running?.skipTransition();

  const html = document.documentElement;
  const box = from.getBoundingClientRect();
  const start: Point = [box.left + box.width / 2, box.top + box.height / 2];
  const { ink, page } = splash(start);

  // Pen ink, except over a pen blue ground, where nobody would see it.
  const ground = document
    .elementsFromPoint(start[0], window.innerHeight * 0.42)
    .find((e) => e.matches(".theme-pen, .theme-paper"));
  const sheet = document.createElement("div");
  sheet.className = "ink-sheet";
  sheet.setAttribute("aria-hidden", "true");

  html.dataset.ink = "";
  const transition = document.startViewTransition(() => {
    change();
    if (ground?.matches(".theme-pen")) sheet.dataset.on = "pen";
    document.body.append(sheet);
  });
  running = transition;

  const clips: Animation[] = [];
  const run = (clip: string[], pseudoElement: string): void => {
    clips.push(
      html.animate(
        { clipPath: clip },
        { duration: FALL + SPREAD, fill: "both", pseudoElement }
      )
    );
  };
  transition.ready.then(
    () => {
      run(page, "::view-transition-new(root)");
      run(ink, "::view-transition-new(theme-ink)");
    },
    () => {
      /* skipped: the theme has changed all the same */
    }
  );
  void transition.finished.finally(() => {
    sheet.remove();
    // They hold their last frame, and would pile up on <html>.
    clips.forEach((a) => a.cancel());
    if (running !== transition) return;
    running = undefined;
    delete html.dataset.ink;
  });
}
