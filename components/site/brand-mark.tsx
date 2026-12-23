import type { ReactNode } from "react";

import { MARK_PATH, MARK_VIEWBOX } from "@/lib/brand-mark";

/** The logo, in the current text colour. Decorative: name it on the link. */
export function BrandMark({ className }: { className?: string }): ReactNode {
  return (
    <svg viewBox={MARK_VIEWBOX} className={className} aria-hidden="true">
      <path d={MARK_PATH} fill="currentColor" />
    </svg>
  );
}
