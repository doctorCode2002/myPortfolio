import type { CSSProperties, ReactNode } from "react";

import { AboutTitle } from "./about-title";
import { Correction } from "./correction";
import { QuoteSlip } from "./quote-slip";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { CV_PATH } from "@/lib/content/contact";
import { PROJECTS } from "@/lib/content/projects";

/** Clients whose site is in the work section come first. */
const QUOTES = ["eyad", "saleh", "ahmad", "omar"] as const;
const TILTS = [-1.4, 1.1, -0.6, 1.6];
const FACTS = ["since", "clients", "based", "languages"] as const;

const LINK =
  "inline-block py-1 text-[16px] font-medium underline decoration-2 underline-offset-[6px] hover:no-underline";

/** Who does the work, then what clients say about it, on one blue ground. */
export function HomeAbout({ dict }: { dict: Dictionary }): ReactNode {
  const a = dict.home.about;
  const t = dict.home.testimonials;
  const facts = dict.aboutStudio.hero.facts;

  // z-81 lifts it above the film grain (80), like the hero.
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="theme-pen glow-band font-brand bg-background relative z-[81] px-5 pt-24 pb-24 sm:px-10 sm:pt-32 sm:pb-36"
    >
      <div className="wide:grid-cols-[8fr_4fr] wide:items-end grid gap-10">
        <AboutTitle id="about-title" {...a} />
        <p className="max-w-[34rem] text-[clamp(1.125rem,2vw,1.5rem)] leading-[1.35] font-medium">
          {a.body}
        </p>
      </div>

      <div className="wide:grid-cols-[7fr_5fr] wide:gap-12 mt-24 grid gap-12 sm:mt-40">
        <Correction as="h3" {...a.fix} />
        <div className="max-w-[34rem]">
          {a.story.map((s) => (
            <p
              key={s}
              className="mb-4 text-[clamp(1.125rem,1.5vw,1.25rem)] leading-[1.45] font-medium"
            >
              {s}
            </p>
          ))}
          <dl className="mt-8">
            {FACTS.map((f) => (
              <div
                key={f}
                className="border-line flex flex-wrap items-baseline justify-between gap-x-6 border-t py-3 text-[16px]"
              >
                <dt className="font-medium">{facts[f].label}</dt>
                <dd className="font-black">{facts[f].value}</dd>
              </div>
            ))}
          </dl>
          <a href={CV_PATH} download className={`${LINK} mt-4`}>
            {a.cv}
          </a>
        </div>
      </div>

      <div className="wide:grid-cols-[5fr_7fr] wide:gap-12 mt-28 grid grid-cols-[minmax(0,1fr)] gap-12 sm:mt-44">
        <div>
          <div className="slips-title">
            <Correction as="h3" {...t.fix} />
          </div>
        </div>
        <ul>
          {QUOTES.map((id, i) => {
            const q = dict.testimonials.items[id];
            const site = PROJECTS.find((p) => p.id === id)?.href;
            return (
              <li
                key={id}
                style={
                  { "--i": i, "--tilt": `${TILTS[i]}deg` } as CSSProperties
                }
                className="slip theme-paper bg-background border-pen border-2 p-6 sm:p-10"
              >
                <figure className="flex flex-1 flex-col justify-between gap-10">
                  <QuoteSlip quote={q.quote} mark={t.marks[id]} />
                  <figcaption className="text-[16px] leading-[1.45] font-medium">
                    <span className="block text-[22px] leading-[1.15] font-black tracking-[-0.015em]">
                      {q.name}
                    </span>
                    <span className="flex flex-wrap items-baseline gap-x-4">
                      {" "}
                      <span>{site ? q.role : `${q.role}, ${q.company}`}</span>
                      {site && (
                        <a
                          href={site}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={LINK}
                        >
                          {t.site}
                          <span className="sr-only">
                            : {q.name} ({dict.studio.projects.opensInNewTab})
                          </span>
                        </a>
                      )}
                    </span>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
