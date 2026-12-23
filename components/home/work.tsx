import type { ReactNode } from "react";

import { WorkShelf } from "./work-shelf";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { PROJECTS } from "@/lib/content/projects";

/** The work, told like the hero: what was wrong, crossed out, and the fix by hand. */
export function HomeWork({ dict }: { dict: Dictionary }): ReactNode {
  const w = dict.home.proof;

  // Each section is its own layer (81), under the header (90).
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="theme-paper font-brand bg-background relative z-[81]"
    >
      {/* On the blue the hero ends in. */}
      <div className="theme-pen glow-none bg-background px-5 pt-20 pb-10 sm:px-10 sm:pt-28 sm:pb-14">
        <h2
          id="work-title"
          className="max-w-[14ch] text-[clamp(2.75rem,9vw,9rem)] leading-[0.92] font-black tracking-[-0.035em]"
        >
          {w.title}
        </h2>
      </div>
      <WorkShelf
        newTab={dict.studio.projects.opensInNewTab}
        cases={PROJECTS.map(({ id, href }) => ({
          id,
          href,
          name: dict.projects.items[id].title,
          outcome: dict.workPage.cases[id].outcome,
          fix: w.fixes[id],
        }))}
      />
    </section>
  );
}
