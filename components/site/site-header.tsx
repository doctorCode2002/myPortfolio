"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { BrandMark } from "./brand-mark";
import { SiteMenu } from "./site-menu";
import { NAV_SECTIONS, useActiveSection } from "./site-nav";
import { ThemeToggle } from "./theme-toggle";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { STRIKES } from "@/components/home/hero-art";

export type HeaderCopy = Pick<
  Dictionary["studio"],
  "brand" | "nav" | "theme"
> & { contact: { opensInNewTab: string } };

/** Drawn round the place you are, with the end of the line past its start. */
function PenCircle(): ReactNode {
  return (
    <svg
      viewBox="0 0 100 44"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pen-circle"
    >
      <path
        d="M80 6C58-1 24 1 10 11-3 21 3 36 27 40c24 4 57 2 67-10C103 18 88 6 62 3.5c-11-1-22-.5-32 2"
        pathLength={1}
      />
    </svg>
  );
}

/**
 * Fixed header, in the "Blue pen" identity: three loose blocks with the page
 * between them. The pen circles the section you are in. Scrolling down leaves
 * only that one on screen; scrolling up, hover or the keyboard brings the rest
 * back (globals.css under "site bar"). Below `lg` the links and the contact
 * button move into a full-screen menu (site-menu.tsx).
 */
export function SiteHeader({ studio }: { studio: HeaderCopy }): ReactNode {
  const active = useActiveSection();
  const [scrolled, setScrolled] = useState(false);
  const [folded, setFolded] = useState(false);
  const lastY = useRef(0);
  const t = studio.nav;

  // Fold while scrolling down, unfold while scrolling up. Decided by direction
  // with a dead zone, not by per-event deltas: smooth scrolling emits many
  // tiny steps as it eases, and reacting to each one made the bar flicker.
  // `anchor` is where the current scroll direction began; the bar only
  // changes state after travelling SLACK px from it in one direction.
  useEffect(() => {
    const SLACK = 12;
    const ALWAYS_OPEN_ABOVE = 120;
    let anchor = window.scrollY;
    let goingDown = false;
    let raf = 0;

    const update = (): void => {
      raf = 0;
      const y = Math.max(0, window.scrollY);
      const last = lastY.current;
      lastY.current = y;
      setScrolled(y > 24);

      if (y <= ALWAYS_OPEN_ABOVE) {
        setFolded(false);
        anchor = y;
        return;
      }
      if (y === last) return;

      const down = y > last;
      if (down !== goingDown) {
        goingDown = down;
        anchor = last;
      }
      if (down && y - anchor > SLACK) setFolded(true);
      else if (!down && anchor - y > SLACK) setFolded(false);
    };

    const onScroll = (): void => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    lastY.current = window.scrollY;
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      data-folded={folded || undefined}
      data-lifted={scrolled || undefined}
      className="site-bar theme-paper font-brand"
    >
      <a
        href="#top"
        className="bar-block bar-logo text-mark"
        aria-label={studio.brand.name}
      >
        <BrandMark className="size-9" />
      </a>

      <nav aria-label={t.label} className="bar-block bar-links">
        <ul className="flex text-[15px] font-medium">
          {NAV_SECTIONS.map((id) => (
            <li key={id} className="bar-fold">
              <div>
                <a
                  href={`#${id}`}
                  aria-current={id === active ? "location" : undefined}
                  className="bar-link"
                >
                  <span className="bar-word">
                    {t[id]}
                    <svg
                      viewBox="-30 85 1060 105"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="bar-stroke"
                    >
                      <path d={STRIKES[0]} fill="currentColor" />
                    </svg>
                  </span>
                  <PenCircle />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </nav>

      <div className="bar-block bar-end">
        <div className="bar-fold">
          <div>
            <ThemeToggle label={studio.theme.dark} />
          </div>
        </div>
        <a
          href="#contact"
          aria-current={active === "contact" ? "location" : undefined}
          className="bar-cta"
        >
          {t.cta}
          <PenCircle />
        </a>
        <SiteMenu studio={studio} active={active} />
      </div>
    </header>
  );
}
