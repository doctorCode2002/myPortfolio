import type { ReactNode } from "react";

import { AboutTitle } from "./about-title";
import { Correction } from "./correction";
import { Pulse } from "./pulse";
import { Voices } from "./voices";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { CV_PATH } from "@/lib/content/contact";
import { PROJECTS } from "@/lib/content/projects";

/** Clients whose site is in the work section come first. */
const QUOTES = ["eyad", "saleh", "ahmad", "omar"] as const;
const FACTS = ["since", "clients", "based", "languages"] as const;

/** Who does the work, then what clients say about it, on one blue ground. */
export function HomeAbout({ dict }: { dict: Dictionary }): ReactNode {
  const a = dict.home.about;
  const t = dict.home.testimonials;
  const facts = dict.aboutStudio.hero.facts;

  // Each section is its own layer (81), under the header (90).
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="theme-pen glow-band font-brand bg-background relative z-[81] overflow-x-clip px-5 pt-24 pb-24 sm:px-10 sm:pt-32 sm:pb-32"
    >
      <AboutTitle
        id="about-title"
        circled={a.circled}
        title={a.title}
        note={a.note}
      >
        <p className="wide:mt-3 max-w-[34rem] text-[clamp(1.125rem,1.6vw,1.5rem)] leading-[1.35] font-medium">
          {a.body}
        </p>
      </AboutTitle>

      <Pulse />

      <div className="wide:grid-cols-[7fr_5fr] wide:items-center wide:gap-16 grid gap-12">
        <div>
          <Correction as="h3" {...a.fix} />
          <div className="mt-8 max-w-[36rem] space-y-4 text-[clamp(1.125rem,1.5vw,1.25rem)] leading-[1.45] font-medium">
            {a.story.map((s) => (
              <p key={s}>{s}</p>
            ))}
          </div>
        </div>
        <div className="chart theme-paper bg-background">
          <h4 className="text-[22px] leading-[1.15] font-black tracking-[-0.015em]">
            {a.chart}
          </h4>
          <dl className="mt-4">
            {FACTS.map((f) => (
              <div key={f} className="border-line border-t pt-2.5 pb-2">
                <dt className="text-[16px] leading-[1.2] font-medium">
                  {facts[f].label}
                </dt>
                <dd className="font-hand text-mark text-[clamp(1.875rem,2.7vw,2.5rem)] leading-[1.05]">
                  {facts[f].value}
                </dd>
              </div>
            ))}
          </dl>
          <a
            href={CV_PATH}
            download
            className="bg-pen mt-4 inline-block px-5 py-3.5 text-[16px] leading-none font-medium text-white hover:underline"
          >
            {a.cv}
          </a>
        </div>
      </div>

      <div className="mt-24 sm:mt-36">
        <Correction as="h3" {...t.fix} />
        <Voices
          voices={QUOTES.map((id) => {
            const { name, role, company, quote } = dict.testimonials.items[id];
            const site = PROJECTS.find((p) => p.id === id)?.href;
            return {
              id,
              name,
              role: site ? role : `${role}, ${company}`,
              quote,
              mark: t.marks[id],
              site,
            };
          })}
          labels={{ site: t.site, newTab: dict.studio.projects.opensInNewTab }}
        />
      </div>
    </section>
  );
}
