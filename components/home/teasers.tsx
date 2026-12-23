import Link from "next/link";
import type { ReactNode } from "react";

import type { Dictionary } from "@/app/[lang]/dictionaries";
import { localePath, type Locale } from "@/lib/i18n";

function Arrow(): ReactNode {
  return (
    <span
      aria-hidden="true"
      className="transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
    >
      →
    </span>
  );
}

/** Mentoring, still in the old look until its section is rebuilt. */
export function HomeMentoring({
  locale,
  dict,
}: {
  locale: Locale;
  dict: Dictionary;
}): ReactNode {
  const m = dict.home.mentoring;

  return (
    <section
      aria-label={m.eyebrow}
      className="px-5 pt-24 pb-24 sm:px-10 sm:pt-36 sm:pb-36"
    >
      <div className="mx-auto grid max-w-[1440px] gap-4">
        <article className="border-line flex flex-col justify-between gap-10 rounded-[28px] border p-7 sm:p-10">
          <p className="text-muted-foreground font-mono text-[11px] tracking-[0.22em] uppercase">
            (06) {m.eyebrow}
          </p>
          <div>
            <h2 className="font-display text-[clamp(2.2rem,3.6vw,3.25rem)] leading-[0.98] tracking-[-0.02em] italic">
              {m.title}
            </h2>
            <p className="text-foreground/65 mt-5 text-[15px] leading-[1.6]">
              {m.body}
            </p>
          </div>
          <Link
            href={localePath(locale, "/mentoring")}
            className="group hover:text-ember inline-flex w-fit items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase transition-colors"
          >
            {m.cta} <Arrow />
          </Link>
        </article>
      </div>
    </section>
  );
}
