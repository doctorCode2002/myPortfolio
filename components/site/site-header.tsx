"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { BrandMark } from "./brand-mark";
import { SiteMenu } from "./site-menu";
import { SITE_ROUTES, isActivePath } from "./site-nav";
import { ThemeToggle } from "./theme-toggle";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { localePath, type Locale } from "@/lib/i18n";

type Studio = Dictionary["studio"];

/**
 * Fixed header, in the "Blue pen" identity. It slides away while scrolling down
 * and returns on any scroll up. Below `lg` the links and the contact button
 * move into a full-screen menu (site-menu.tsx).
 */
export function SiteHeader({
  locale,
  studio,
}: {
  locale: Locale;
  studio: Studio;
}): ReactNode {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const t = studio.nav;

  // Hide while scrolling down, show while scrolling up. Decided by direction
  // with a dead zone, not by per-event deltas: smooth scrolling emits many
  // tiny steps as it eases, and reacting to each one made the bar flicker.
  // `anchor` is where the current scroll direction began; the bar only
  // changes state after travelling SLACK px from it in one direction.
  useEffect(() => {
    const SLACK = 12;
    const ALWAYS_SHOWN_ABOVE = 120;
    let anchor = window.scrollY;
    let goingDown = false;
    let raf = 0;

    const update = (): void => {
      raf = 0;
      const y = Math.max(0, window.scrollY);
      const last = lastY.current;
      lastY.current = y;
      setScrolled(y > 24);

      if (y <= ALWAYS_SHOWN_ABOVE) {
        setHidden(false);
        anchor = y;
        return;
      }
      if (y === last) return;

      const down = y > last;
      if (down !== goingDown) {
        goingDown = down;
        anchor = last;
      }
      if (down && y - anchor > SLACK) setHidden(true);
      else if (!down && anchor - y > SLACK) setHidden(false);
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

  const home = localePath(locale, "/");
  const contactHref = `${pathname}#contact`;

  return (
    <header
      onFocusCapture={() => setHidden(false)}
      style={{ viewTransitionName: "site-header" }}
      className={`theme-paper font-brand fixed inset-x-0 top-0 z-[90] transition-[transform,background-color,border-color] duration-500 ease-[cubic-bezier(.2,.7,.1,1)] ${
        hidden ? "-translate-y-full" : "translate-y-0"
      } ${scrolled ? "border-line bg-background border-b" : "bg-background border-b border-transparent"}`}
    >
      <div className="flex h-16 w-full items-center justify-between gap-4 px-5 sm:h-[72px] sm:px-10">
        <Link href={home} className="text-mark" aria-label={studio.brand.name}>
          <BrandMark className="size-9 sm:size-10" />
        </Link>

        <nav aria-label={t.label} className="hidden lg:block">
          <ul className="flex items-center gap-8 text-[15px] font-medium lg:gap-10">
            {SITE_ROUTES.map((r) => {
              const active = isActivePath(pathname, r.path);
              return (
                <li key={r.key}>
                  <Link
                    href={localePath(locale, r.path)}
                    aria-current={active ? "page" : undefined}
                    className={`hover:text-mark relative py-2 transition-colors ${active ? "text-mark" : ""}`}
                  >
                    {t[r.key]}
                    {active ? (
                      <span
                        className="bg-mark absolute -bottom-0.5 left-0 size-1.5"
                        aria-hidden="true"
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle label={studio.theme.dark} />
          <a
            href={contactHref}
            className="bg-pen hover:bg-foreground hover:text-background ml-2 hidden px-4 py-2.5 text-[15px] leading-none font-medium text-white transition-colors lg:inline-block"
          >
            {t.cta}
          </a>
          <SiteMenu locale={locale} studio={studio} pathname={pathname} />
        </div>
      </div>
    </header>
  );
}
