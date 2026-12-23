import Image from "next/image";
import type { ReactNode } from "react";

import { Correction } from "./correction";
import { SheetStack } from "./sheet-stack";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { PROJECTS, type Project } from "@/lib/content/projects";

const host = (href: string): string => new URL(href).host.replace("www.", "");

/** Pen blue and paper in turn. Nothing slides over the last sheet, so its blue
 *  fades out again before the services. */
const themeOf = (i: number): string => {
  if (i % 2) return "theme-paper";
  return `theme-pen ${i === PROJECTS.length - 1 ? "glow-band" : "glow-rise"}`;
};

function Sheet({
  project,
  theme,
  dict,
}: {
  project: Project;
  theme: string;
  dict: Dictionary;
}): ReactNode {
  const { id } = project;
  const fix = dict.home.proof.fixes[id];
  const study = dict.workPage.cases[id];

  return (
    <li
      className={`sheet ${theme} bg-background wide:grid-cols-[5fr_7fr] wide:gap-12 wide:py-0 wide:pr-0 grid gap-10 px-5 py-16 sm:px-10 sm:py-20`}
    >
      <div className="wide:flex wide:flex-col wide:justify-between wide:gap-10 wide:pt-28 wide:pb-10 contents">
        <Correction {...fix} />
        <div className="order-last max-w-[30rem]">
          <h3 className="text-[22px] leading-[1.15] font-black tracking-[-0.015em]">
            {dict.projects.items[id].title}
          </h3>
          <p className="mt-2 text-[16px] leading-[1.45] font-medium">
            {study.outcome}
          </p>
          <a
            href={project.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block py-1 text-[16px] font-medium underline decoration-2 underline-offset-[6px] hover:no-underline"
          >
            {host(project.href)}
            <span className="sr-only">
              {" "}
              ({dict.studio.projects.opensInNewTab})
            </span>
          </a>
        </div>
      </div>
      {/* The desktop view on phones too, edge to edge so it stays readable. */}
      <a
        href={project.href}
        target="_blank"
        rel="noopener noreferrer"
        className="wide:order-last wide:mx-0 wide:w-full wide:max-w-full wide:self-center -mx-5 block w-screen max-w-none sm:-mx-10"
      >
        <Image
          src={`/work/${id}.webp`}
          alt={fix.alt}
          width={1800}
          height={1125}
          sizes="(min-width: 1200px) 58vw, 100vw"
          className="h-auto w-full"
        />
        <span className="sr-only">({dict.studio.projects.opensInNewTab})</span>
      </a>
    </li>
  );
}

/**
 * The work, told like the hero: what was wrong, crossed out, and the fix by
 * hand. Sheets alternate Pen blue and white and slide over each
 * other (sizes in globals.css under "sheets").
 */
export function HomeWork({ dict }: { dict: Dictionary }): ReactNode {
  const w = dict.home.proof;

  // z-81 lifts it above the film grain (80), like the hero.
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="font-brand relative z-[81]"
    >
      <div className="theme-pen glow-none bg-background px-5 pt-20 sm:px-10 sm:pt-28">
        <h2
          id="work-title"
          className="max-w-[14ch] text-[clamp(2.75rem,9vw,9rem)] leading-[0.92] font-black tracking-[-0.035em]"
        >
          {w.title}
        </h2>
      </div>
      <SheetStack>
        {PROJECTS.map((p, i) => (
          <Sheet key={p.id} project={p} theme={themeOf(i)} dict={dict} />
        ))}
      </SheetStack>
    </section>
  );
}
