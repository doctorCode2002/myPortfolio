"use client";

import { useScroll } from "motion/react";
import Image from "next/image";
import {
  Fragment,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";

import { QuoteSlip } from "./quote-slip";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { Picture } from "@/components/site/picture";
import Stack from "@/components/vendor/reactbits/Stack";
import { EMAIL } from "@/lib/content/contact";
import { isMotionAllowed } from "@/lib/motion";

type Copy = Dictionary["home"]["mentoring"];
type Quote = { id: string; name: string; role: string; quote: string };

const LOGOS: Record<string, string> = {
  HTML: "/logos/html.svg",
  CSS: "/logos/css.svg",
  JavaScript: "/logos/javascript.svg",
  React: "/logos/react.svg",
  Git: "/logos/git.svg",
};
/** AI has no logo of its own, so the robot from the hero stands in. */
const ROBOT = "/hero/robot";

/** Centre line of the chrome line, in thousandths of its picture's width. */
const LINE =
  "M-26 193L-7 191L12 190L32 190L53 191L74 193L96 196L118 201L140 205L162 209L184 213L206 217L228 221L250 224L272 226L294 228L316 229L339 228L361 227L383 223L406 219L428 214L449 209L470 203L489 197L508 191L526 184L543 177L560 170L576 164L591 159L606 155L620 151L633 149L647 147L660 146L673 147L686 148L700 151L713 156L727 161L740 166L754 171L766 176L779 180L790 183L802 185L813 187L824 188L834 188L844 187L854 184L864 179L873 174L882 167L890 160L896 152L902 143L906 133L909 123L910 112L910 102L909 91L907 81L903 72L897 63L890 54L882 47L873 40L864 35L854 31L844 29L833 29L823 30L812 32L802 36L793 41L785 47L779 54L774 63L770 73L767 83L766 94L766 106L767 117L770 129L774 142L780 154L787 165L796 176L806 185L817 193L830 199L844 204L859 208L874 211L890 212L906 212L923 211L940 209L957 206L974 202L991 198L1008 193L1026 189L1026 189";
/** The rest of it from the top of the loop, where line-over.webp takes over. */
const LINE_OVER = `M${LINE.slice(LINE.indexOf("833 29"))}`;
const LINE_BOX = { x: 0, y: 0, width: 1000, height: 257.3 };

/** How long the pen stays on each word when it runs down the list by itself. */
const STAY = 1100;

/**
 * What I teach. Pointing at a word, tapping it or tabbing to it pops up its
 * logo and writes its note. The first time the list is on screen the pen runs
 * down it once, until the visitor takes over. Without JavaScript or motion
 * every logo and note simply shows (globals.css under "course").
 */
function Lessons({ lessons }: { lessons: Copy["lessons"] }): ReactNode {
  const list = useRef<HTMLUListElement>(null);
  const timer = useRef<number>(undefined);
  const seen = useRef<IntersectionObserver>(undefined);
  const [on, setOn] = useState(-1);
  const count = lessons.length;

  useEffect(() => {
    const el = list.current;
    if (!el || !isMotionAllowed()) return;
    el.dataset.live = "";
    const step = (i: number): void => {
      setOn(i);
      if (i < count - 1)
        timer.current = window.setTimeout(() => step(i + 1), STAY);
    };
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        watch.disconnect();
        step(0);
      },
      { rootMargin: "0px 0px -35% 0px" }
    );
    seen.current = watch;
    watch.observe(el);
    return () => {
      watch.disconnect();
      window.clearTimeout(timer.current);
      delete el.dataset.live;
    };
  }, [count]);

  const pick = (i: number): void => {
    seen.current?.disconnect();
    window.clearTimeout(timer.current);
    setOn(i);
  };

  return (
    <ul ref={list} className="lessons">
      {lessons.map((l, i) => {
        const logo = LOGOS[l.word];
        return (
          <li key={l.word}>
            <button
              type="button"
              data-on={on === i || undefined}
              onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
              onFocus={(e) => e.target.matches(":focus-visible") && pick(i)}
              onClick={() => pick(i)}
              className="lesson"
            >
              {logo ? (
                <Image
                  src={logo}
                  alt=""
                  width={24}
                  height={24}
                  className="lesson-logo"
                />
              ) : (
                <Picture
                  name={ROBOT}
                  alt=""
                  sizes="8rem"
                  className="lesson-logo"
                />
              )}
              <span className="lesson-word">{l.word}</span>{" "}
              <span className="lesson-note">{l.note}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Student quotes as a pile of slips: drag, flick or click the top one away. */
function Pile({ copy: c, quotes }: { copy: Copy; quotes: Quote[] }): ReactNode {
  const next = useRef<(() => void) | null>(null);
  const [top, setTop] = useState(0);

  return (
    <div className="pile">
      <Stack
        className="pile-cards"
        label={c.pile}
        layout="pile"
        spread={0.3}
        depth={0}
        radius={0}
        shadow={false}
        tilt={14}
        sendToBackOnClick
        nextRef={next}
        onChange={setTop}
        cards={quotes.map((q) => (
          <figure key={q.id} className="pile-slip theme-pen bg-background">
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
        ))}
      />
      <p className="pile-foot">
        <button
          type="button"
          onClick={() => next.current?.()}
          className="cursor-pointer py-2 underline decoration-2 underline-offset-[6px] hover:no-underline"
        >
          {c.next}
        </button>
        <span aria-live="polite">
          {top + 1}/{quotes.length}
        </span>
      </p>
    </div>
  );
}

/**
 * The chrome line under the invitation. Scrolling draws it, and scrolling back
 * takes it away again. It crosses itself, so it is two pictures: the line up to
 * the top of its loop, and the rest, which passes over it. In one picture the
 * pen would uncover part of the second strand while drawing the first. Without
 * JavaScript or motion it simply shows.
 */
function ChromeLine(): ReactNode {
  const mask = useId();
  const root = useRef<SVGSVGElement>(null);
  const pen = useRef<SVGPathElement>(null);
  const penOver = useRef<SVGPathElement>(null);
  const { scrollYProgress } = useScroll({
    // Only measured as an element, which an SVG is too.
    target: root as unknown as RefObject<HTMLElement | null>,
    offset: ["start 0.95", "start 0.35"],
  });

  useEffect(() => {
    const [svg, first, second] = [root.current, pen.current, penOver.current];
    if (!svg || !first || !second || !isMotionAllowed()) return;
    const turn = 1 - second.getTotalLength() / first.getTotalLength();
    const draw = (p: number): void => {
      const over = Math.max(0, (p - turn) / (1 - turn));
      first.style.strokeDashoffset = String(1 - p);
      second.style.strokeDashoffset = String(1 - over);
      // The round tip would show as a dot before the second strand starts.
      second.style.visibility = over > 0 ? "" : "hidden";
      svg.toggleAttribute("data-drawing", p < 1);
    };
    draw(scrollYProgress.get());
    const stop = scrollYProgress.on("change", draw);
    return () => {
      stop();
      svg.removeAttribute("data-drawing");
    };
  }, [scrollYProgress]);

  const strands = [
    { id: `${mask}-1`, ref: pen, d: LINE, src: "/ai/line.webp" },
    { id: `${mask}-2`, ref: penOver, d: LINE_OVER, src: "/ai/line-over.webp" },
  ];
  return (
    <svg
      ref={root}
      viewBox={`0 0 ${LINE_BOX.width} ${LINE_BOX.height}`}
      aria-hidden="true"
      className="course-stroke"
    >
      {strands.map((s) => (
        <Fragment key={s.id}>
          <mask id={s.id} maskUnits="userSpaceOnUse" {...LINE_BOX}>
            <path
              ref={s.ref}
              d={s.d}
              pathLength={1}
              fill="none"
              stroke="#fff"
              strokeWidth={58}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="1 2"
            />
          </mask>
          <image
            href={s.src}
            {...LINE_BOX}
            style={{ "--mask": `url(#${s.id})` } as CSSProperties}
          />
        </Fragment>
      ))}
    </svg>
  );
}

/** Mentoring: what I teach, what students say, and an invitation. */
export function Course({
  copy: c,
  quotes,
  id,
}: {
  copy: Copy;
  quotes: Quote[];
  id: string;
}): ReactNode {
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(c.subject)}`;
  return (
    <div className="px-5 pt-24 sm:px-10 sm:pt-32">
      <div className="wide:grid-cols-[8fr_4fr] wide:items-end grid gap-8">
        <h2
          id={id}
          className="max-w-[12ch] text-[clamp(2.75rem,9vw,9rem)] leading-[0.92] font-black tracking-[-0.035em]"
        >
          {c.title}
        </h2>
        <p className="max-w-[34rem] text-[clamp(1.125rem,2vw,1.5rem)] leading-[1.35] font-medium">
          {c.body}
        </p>
      </div>

      <div className="wide:grid-cols-[8fr_4fr] wide:items-center wide:gap-12 mt-16 grid grid-cols-[minmax(0,1fr)] gap-16 sm:mt-24">
        <Lessons lessons={c.lessons} />
        <Pile copy={c} quotes={quotes} />
      </div>

      <div className="course-end">
        <h3 className="course-turn">{c.turn}</h3>
        <ChromeLine />
        <a
          href={mail}
          className="bg-pen inline-block px-6 py-4 text-[clamp(1.125rem,1.6vw,1.5rem)] leading-none font-medium text-white hover:underline"
        >
          {c.ask}
        </a>
      </div>
    </div>
  );
}
