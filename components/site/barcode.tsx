import type { ReactNode } from "react";

/**
 * "mohammedabutaleb.com" as a real Code 128 barcode: widths of alternating
 * bars and gaps, starting with a bar. Generated once with JsBarcode 3.12
 * (format CODE128B) instead of shipping the library for one fixed value.
 */
const RUNS =
  "2112144131111341111224111211244131114131111122141412211211241214211242111241121211242211141122141214211222311411221341114131111131232331112";

const { path: BARS, width: MODULES } = [...RUNS].reduce(
  (acc, run, i) => {
    const w = Number(run);
    return {
      path: i % 2 ? acc.path : `${acc.path}M${acc.width} 0h${w}v1h-${w}z`,
      width: acc.width + w,
    };
  },
  { path: "", width: 0 }
);

/** One CSS pixel per module, so every bar lands on whole pixels. */
export function Barcode({ className = "" }: { className?: string }): ReactNode {
  return (
    <svg
      viewBox={`0 0 ${MODULES} 1`}
      width={MODULES}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      <path d={BARS} fill="currentColor" />
    </svg>
  );
}
