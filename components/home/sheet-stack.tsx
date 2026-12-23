"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * A list of sheets that hold in place while the next one slides over them. A
 * sheet taller than the screen scrolls to its end first, so CSS needs each
 * sheet's height (`--sheet-h`, see "sheets" in globals.css). Without JavaScript
 * the sheets simply scroll.
 */
export function SheetStack({ children }: { children: ReactNode }): ReactNode {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const sheets = [...el.children] as HTMLElement[];
    const sizes = new ResizeObserver(() => {
      for (const s of sheets)
        s.style.setProperty("--sheet-h", `${s.offsetHeight}px`);
    });
    sheets.forEach((s) => sizes.observe(s));

    // Tabbing back to a link on a covered sheet: the browser thinks it is in
    // view, so bring its sheet back.
    const onFocus = (e: FocusEvent) => {
      const i = sheets.findIndex((s) => s.contains(e.target as Node));
      const next = sheets[i + 1];
      const link = e.target as HTMLElement;
      if (!next || !link.matches(":focus-visible")) return;
      const covered = link.getBoundingClientRect().bottom;
      if (next.getBoundingClientRect().top >= covered) return;
      const before = sheets
        .slice(0, i + 1)
        .reduce((h, s) => h + s.offsetHeight, 0);
      const end = el.getBoundingClientRect().top + window.scrollY + before;
      window.scrollTo({ top: end - window.innerHeight, behavior: "instant" });
    };
    el.addEventListener("focusin", onFocus);
    return () => {
      sizes.disconnect();
      el.removeEventListener("focusin", onFocus);
    };
  }, []);

  return <ol ref={list}>{children}</ol>;
}
