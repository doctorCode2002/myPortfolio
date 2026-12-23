import Image from "next/image";
import type { ReactNode } from "react";

import { Correction } from "./correction";
import { SheetStack } from "./sheet-stack";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { PROJECTS, type Project, type ProjectId } from "@/lib/content/projects";

/** Shown as full sheets, in this order. The others follow as a list. */
const LEAD = ["waco", "teryaq", "khidmty", "saleh"] as const;
type LeadId = (typeof LEAD)[number];

const byId = (id: ProjectId): Project => {
  const project = PROJECTS.find((p) => p.id === id);
  if (!project) throw new Error(`Unknown project: ${id}`);
  return project;
};

const host = (href: string): string => new URL(href).host.replace("www.", "");

function Sheet({
  id,
  theme,
  dict,
}: {
  id: LeadId;
  theme: string;
  dict: Dictionary;
}): ReactNode {
  const project = byId(id);
  const fix = dict.home.proof.fixes[id];
  const study = dict.workPage.cases[id];

  return (
    <li
      className={`work-sheet ${theme} bg-background wide:grid-cols-[5fr_7fr] wide:gap-12 wide:py-0 wide:pr-0 grid gap-10 px-5 py-16 sm:px-10 sm:py-20`}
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
      {/* One picture per layout; the hidden one is lazy, so it never loads. */}
      <div className="wide:self-center wide:order-last">
        <Image
          src={`/work/${id}.webp`}
          alt={fix.alt}
          width={1800}
          height={1125}
          sizes="(min-width: 1200px) 58vw, 100vw"
          className="hidden h-auto w-full sm:block"
        />
        <Image
          src={`/work/${id}-phone.webp`}
          alt={fix.alt}
          width={780}
          height={1560}
          sizes="100vw"
          className="aspect-[4/5] w-full object-cover object-top sm:hidden"
        />
      </div>
    </li>
  );
}

/**
 * The work, told like the hero: what was wrong, crossed out, and the fix by
 * hand. Sheets alternate Pen blue and white and slide over each
 * other (sizes in globals.css under "work").
 */
export function HomeWork({ dict }: { dict: Dictionary }): ReactNode {
  const w = dict.home.proof;
  const rest = PROJECTS.filter(
    (p) => !(LEAD as readonly string[]).includes(p.id)
  );

  // z-81 lifts it above the film grain (80), like the hero.
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="font-brand relative z-[81]"
    >
      <div className="theme-pen bg-background px-5 pt-20 sm:px-10 sm:pt-28">
        <h2
          id="work-title"
          className="max-w-[14ch] text-[clamp(2.75rem,9vw,9rem)] leading-[0.92] font-black tracking-[-0.035em]"
        >
          {w.title}
        </h2>
      </div>
      <SheetStack>
        {LEAD.map((id, i) => (
          <Sheet
            key={id}
            id={id}
            theme={i % 2 ? "theme-white" : "theme-pen"}
            dict={dict}
          />
        ))}
      </SheetStack>
      <div className="theme-pen bg-background relative px-5 py-16 sm:px-10 sm:py-24">
        <h3 className="text-[22px] leading-[1.15] font-black tracking-[-0.015em]">
          {w.more}
        </h3>
        <ul className="mt-6">
          {rest.map((p) => (
            <li key={p.id} className="border-line border-t">
              <a
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 py-5"
              >
                <span className="text-[clamp(2.25rem,6vw,5.5rem)] leading-none font-black tracking-[-0.03em] decoration-[0.06em] underline-offset-[0.12em] group-hover:underline">
                  {dict.projects.items[p.id].title}
                </span>
                <span className="text-[16px] font-medium">
                  {dict.studio.projects.categories[p.id]}, {p.year}
                </span>
                <span className="sr-only">
                  ({dict.studio.projects.opensInNewTab})
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
