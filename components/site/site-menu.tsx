"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { BrandMark } from "./brand-mark";
import { NAV_SECTIONS, type useActiveSection } from "./site-nav";
import type { HeaderCopy } from "./site-header";
import { STRIKES } from "@/components/home/hero-art";
import {
  SMOOTH_SCROLL_PAUSE,
  SMOOTH_SCROLL_RESUME,
} from "@/components/layout/smooth-scroll";
import { CONTACT_LINKS, EMAIL } from "@/lib/content/contact";

/** Two lines that cross into an X while the menu is open. */
function MenuIcon(): ReactNode {
  return (
    <span aria-hidden="true" className="menu-icon relative block size-6">
      <span className="absolute inset-x-0 top-[7px] h-[2.5px] bg-current" />
      <span className="absolute inset-x-0 top-[15px] h-[2.5px] bg-current" />
    </span>
  );
}

const BUTTON =
  "flex h-11 items-center gap-2.5 text-[16px] leading-none font-medium";

/**
 * The menu on phones and tablets. A native modal dialog, so focus, Escape and
 * the page behind are handled by the browser. It opens as a circle growing out
 * of its button and closes back into it: `data-state` drives CSS transitions
 * (globals.css under "menu"), so it can be reversed halfway.
 */
export function SiteMenu({
  studio,
  active,
}: {
  studio: HeaderCopy;
  active: ReturnType<typeof useActiveSection>;
}): ReactNode {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const t = studio.nav;
  /** The button says where you are, once you are past the hero. */
  const place = active === "home" ? null : t[active];

  const show = (): void => {
    const d = dialog.current;
    const from = opener.current?.getBoundingClientRect();
    if (!d || !from) return;
    d.style.setProperty("--x", `${from.right - 12}px`);
    d.style.setProperty("--y", `${from.top + from.height / 2}px`);
    d.style.setProperty("--d", `${Math.hypot(innerWidth, innerHeight)}px`);
    d.showModal();
    closer.current?.focus();
    d.getBoundingClientRect(); // start the transitions from the closed state
    d.dataset.state = "open";
    setOpen(true);
  };

  const hide = (): void => {
    const d = dialog.current;
    if (!d?.open || d.dataset.state !== "open") return;
    d.dataset.state = "closed";
    setOpen(false);
    void Promise.allSettled(d.getAnimations().map((a) => a.finished)).then(
      () => {
        if (d.dataset.state === "closed") d.close();
      }
    );
  };

  // The page behind stands still, and is free again as soon as closing starts.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    window.dispatchEvent(new Event(SMOOTH_SCROLL_PAUSE));
    return () => {
      html.style.overflow = before;
      window.dispatchEvent(new Event(SMOOTH_SCROLL_RESUME));
    };
  }, [open]);

  // The desktop bar takes over at `lg`; an open menu would lock the page.
  const onWide = useEffectEvent(hide);
  useEffect(() => {
    const lg = window.matchMedia("(min-width: 1024px)");
    const onChange = (): void => {
      if (lg.matches) onWide();
    };
    lg.addEventListener("change", onChange);
    return () => lg.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <button
        ref={opener}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls="site-menu"
        aria-label={place ? `${t.menu}: ${place}` : undefined}
        onClick={show}
        className={`${BUTTON} text-mark pl-2 lg:hidden`}
      >
        <span key={active} className="menu-place">
          {place ?? t.menu}
        </span>
        <MenuIcon />
      </button>

      <dialog
        ref={dialog}
        id="site-menu"
        aria-label={t.menu}
        data-lenis-prevent
        onCancel={(e) => {
          e.preventDefault();
          hide();
        }}
        className="site-menu theme-pen glow-rise font-brand bg-background fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-x-clip overflow-y-auto open:flex"
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-5 sm:h-[72px] sm:px-10">
          <a href="#top" onClick={hide} aria-label={studio.brand.name}>
            <BrandMark className="size-9 sm:size-10" />
          </a>
          <button ref={closer} type="button" onClick={hide} className={BUTTON}>
            {t.close}
            <MenuIcon />
          </button>
        </div>

        <nav
          aria-label={t.label}
          className="flex grow flex-col justify-center px-5 py-6 sm:px-10"
        >
          <ul>
            {(["home", ...NAV_SECTIONS] as const).map((id, i) => {
              const here = id === active;
              return (
                <li key={id} className="overflow-clip">
                  <a
                    href={id === "home" ? "#top" : `#${id}`}
                    onClick={hide}
                    aria-current={here ? "location" : undefined}
                    style={{ ["--i" as string]: i }}
                    className="menu-line group flex h-[1.16em] flex-wrap content-start items-center gap-[0.3em] py-[0.09em] text-[min(16vw,10.5svh,6.5rem)] leading-[0.98] font-black tracking-[-0.035em]"
                  >
                    <span className="relative">
                      {t[id]}
                      <svg
                        viewBox="-30 85 1060 105"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        className="menu-stroke absolute -bottom-[0.06em] left-0 h-[0.16em] w-full overflow-visible"
                      >
                        <path d={STRIKES[0]} fill="currentColor" />
                      </svg>
                    </span>
                    {/* Wraps out of sight when the word leaves no room. */}
                    {here ? (
                      <span
                        aria-hidden="true"
                        className="font-hand -rotate-6 text-[0.5em] leading-none font-normal tracking-normal whitespace-nowrap"
                      >
                        {t.here}
                      </span>
                    ) : null}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="menu-foot shrink-0 px-5 pb-8 text-[16px] font-medium sm:px-10 sm:pb-10">
          <a
            href="#contact"
            onClick={hide}
            className="text-pen hover:bg-ink block bg-white px-5 py-5 text-center text-[18px] leading-none transition-colors hover:text-white sm:inline-block sm:px-8"
          >
            {t.cta}
          </a>
          <div className="mt-5 flex flex-wrap justify-between gap-x-6 gap-y-3">
            <a href={`mailto:${EMAIL}`} className="py-1">
              {EMAIL}
            </a>
            <span className="flex flex-wrap gap-x-5 gap-y-1">
              {CONTACT_LINKS.map((s) => (
                <a
                  key={s.id}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-1"
                >
                  {s.label}
                  <span className="sr-only">
                    {" "}
                    ({studio.contact.opensInNewTab})
                  </span>
                </a>
              ))}
            </span>
          </div>
        </div>
      </dialog>
    </>
  );
}
