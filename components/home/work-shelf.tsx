"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";

import { Correction } from "./correction";
import { Picture } from "@/components/site/picture";
import type { ProjectId } from "@/lib/content/projects";
import { isMotionAllowed } from "@/lib/motion";

type Case = {
  id: ProjectId;
  href: string;
  name: string;
  outcome: string;
  fix: { text: string; wrong: string; right: string; alt: string };
};

const host = (href: string): string => new URL(href).host.replace("www.", "");

/** Narrow screens show a row to swipe (see "work" in globals.css). */
const swipes = (el: HTMLElement): boolean =>
  getComputedStyle(el).overflowX === "auto";

/**
 * The projects side by side as strips of Pen blue. One is open, in full
 * colour, with its problem crossed out above it; pointing at a strip or tabbing
 * to its link opens that one instead. Narrow screens swipe through them, and so
 * does everyone without JavaScript.
 */
export function WorkShelf({
  cases,
  newTab,
}: {
  cases: Case[];
  newTab: string;
}): ReactNode {
  const list = useRef<HTMLOListElement>(null);
  const [on, setOn] = useState(0);

  // Swiping: the project near the middle is the open one.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const items = [...el.children] as HTMLElement[];
    const onScroll = (): void => {
      if (!swipes(el)) return;
      const middle = el.getBoundingClientRect().left + el.clientWidth * 0.45;
      const i = items.findLastIndex(
        (item) => item.getBoundingClientRect().left <= middle
      );
      setOn(Math.max(0, i));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const pick = (i: number): void => {
    if (list.current && !swipes(list.current)) setOn(i);
  };

  // The first click on a closed project opens it, the next one visits it.
  const onPanel = (e: MouseEvent<HTMLElement>, i: number): void => {
    if (i === on) return;
    e.preventDefault();
    pick(i);
    const el = list.current;
    if (el && swipes(el))
      el.scrollTo({
        left: (el.children[i] as HTMLElement).offsetLeft - el.offsetLeft - 20,
        behavior: isMotionAllowed() ? "smooth" : "instant",
      });
  };

  const columns = cases
    .map((_, i) => (i === on ? "var(--open)" : "var(--closed)"))
    .join(" ");

  return (
    <ol
      ref={list}
      className="shelf"
      style={{ "--columns": columns } as CSSProperties}
    >
      {cases.map((c, i) => (
        <li
          key={c.id}
          data-on={i === on || undefined}
          onFocus={(e) => e.target.matches(":focus-visible") && pick(i)}
          className="case"
        >
          <div className="case-words">
            <Correction size="row" {...c.fix} />
          </div>
          {/* The link below says the same, so the keyboard skips this one. */}
          <a
            href={c.href}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={-1}
            onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
            onClick={(e) => onPanel(e, i)}
            className="case-panel"
            style={{ "--column": i + 1 } as CSSProperties}
          >
            <Picture
              name={`/work/${c.id}`}
              alt={c.fix.alt}
              sizes="(min-width: 1200px) 58vw, (min-width: 860px) 44rem, 82vw"
              draggable={false}
              className="case-image"
            />
            <span className="sr-only">({newTab})</span>
            <span aria-hidden="true" className="case-tint">
              <span className="case-name">{c.name}</span>
            </span>
          </a>
          <div className="case-text">
            <h3 className="text-[22px] leading-[1.15] font-black tracking-[-0.015em]">
              {c.name}
            </h3>
            <p className="max-w-[34rem] text-[16px] leading-[1.45] font-medium">
              {c.outcome}
            </p>
            <a
              href={c.href}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 text-[16px] font-medium underline decoration-2 underline-offset-[6px] hover:no-underline"
            >
              {host(c.href)}
              <span className="sr-only"> ({newTab})</span>
            </a>
          </div>
        </li>
      ))}
    </ol>
  );
}
