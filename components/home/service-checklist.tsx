"use client";

import { useState, type ReactNode } from "react";

import { TICKS } from "./hero-art";
import { ServiceRobot } from "./service-robot";
import { SheetStack } from "./sheet-stack";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { EMAIL } from "@/lib/content/contact";
import type { ServiceGroup, ServiceId } from "@/lib/content/services";

export type ChecklistGroup = {
  id: ServiceGroup;
  title: string;
  outcome: string;
  services: ChecklistService[];
};

type ChecklistService = {
  id: ServiceId;
  title: string;
  body: string;
  deliverables: readonly string[];
  timeline: string;
};

/** These stand under or beside the list; the others look over its first line. */
const STANDING: readonly ServiceGroup[] = ["motion", "automation"];

/** Phones: keeps the outcome clear of the robot next to it. */
const OUTCOME_SPACE: Partial<Record<ServiceGroup, string>> = {
  brand: "max-sm:pr-28",
  product: "max-sm:pr-[38vw]",
};

type Labels = { deliverables: string; timeline: string };

function Service({
  service: s,
  tick,
  checked,
  onToggle,
  labels,
}: {
  service: ChecklistService;
  tick: string | undefined;
  checked: boolean;
  onToggle: () => void;
  labels: Labels;
}): ReactNode {
  return (
    <li className="border-line grid grid-cols-[2.25rem_1fr] content-start gap-x-4 border-t py-6">
      <label className="group col-span-2 grid cursor-pointer grid-cols-subgrid items-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={onToggle}
          aria-describedby={`about-${s.id}`}
          className="peer sr-only"
        />
        <span className="border-foreground group-hover:border-mark peer-focus-visible:outline-mark relative block aspect-square border-2 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4">
          <svg
            viewBox="0 0 100 100"
            aria-hidden="true"
            className="service-tick fill-mark absolute inset-0 size-full overflow-visible"
          >
            <path d={tick} />
          </svg>
        </span>
        <span className="text-[clamp(1.375rem,2vw,1.75rem)] leading-[1.05] font-black tracking-[-0.02em]">
          {s.title}
        </span>
      </label>
      <div className="col-start-2 mt-2">
        <p
          id={`about-${s.id}`}
          className="text-[16px] leading-[1.45] font-medium"
        >
          {s.body}
        </p>
        <details className="group/more mt-2">
          <summary className="group/sum inline-flex cursor-pointer list-none items-center gap-2 py-1 text-[16px] font-medium [&::-webkit-details-marker]:hidden">
            <span className="underline decoration-2 underline-offset-[6px] group-hover/sum:no-underline">
              {labels.deliverables}
            </span>
            <span className="sr-only">: {s.title}</span>
            <span
              aria-hidden="true"
              className="text-mark text-[22px] leading-none font-black transition-transform group-open/more:rotate-45"
            >
              +
            </span>
          </summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[16px] leading-[1.45] font-medium">
            {s.deliverables.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <p className="mt-3 text-[16px] font-medium">
            {labels.timeline}: <strong>{s.timeline}</strong>
          </p>
        </details>
      </div>
    </li>
  );
}

/**
 * One sheet per group, sliding over each other like the work above. Real
 * checkboxes, ticked in pen. Ticking works without JavaScript; with
 * it, a bar at the foot of the screen turns the ticks into an email.
 */
export function ServiceChecklist({
  groups,
  copy,
  labels,
}: {
  groups: ChecklistGroup[];
  copy: Dictionary["home"]["checklist"];
  labels: Labels;
}): ReactNode {
  const [ticked, setTicked] = useState<ReadonlySet<ServiceId>>(new Set());

  const toggle = (id: ServiceId) =>
    setTicked((was) => {
      const now = new Set(was);
      if (!now.delete(id)) now.add(id);
      return now;
    });

  const services = groups.flatMap((g) => g.services);
  const chosen = services.filter((s) => ticked.has(s.id));
  const body = `${copy.greeting}\n${chosen.map((s) => `- ${s.title}`).join("\n")}\n\n${copy.closing}\n`;
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(copy.subject)}&body=${encodeURIComponent(body)}`;

  return (
    <>
      <SheetStack>
        {groups.map((g, i) => (
          <li
            key={g.id}
            className={`sheet ${i % 2 ? "theme-pen glow-rise" : "theme-paper"} bg-background px-5 pt-16 pb-28 sm:px-10 sm:pt-20`}
          >
            {STANDING.includes(g.id) ? <ServiceRobot group={g.id} /> : null}
            <div
              role="group"
              aria-labelledby={`group-${g.id}`}
              className={`relative ${STANDING.includes(g.id) ? `service-above service-above-${g.id}` : ""}`}
            >
              <div className="relative pb-8 sm:pb-12">
                {STANDING.includes(g.id) ? null : <ServiceRobot group={g.id} />}
                <h3
                  id={`group-${g.id}`}
                  className="relative text-[min(15.2vw,13rem)] leading-[0.9] font-black tracking-[-0.04em]"
                >
                  {g.title}
                </h3>
                <p
                  className={`relative mt-3 text-[clamp(1.125rem,2vw,1.75rem)] leading-[1.25] font-medium sm:mt-5 ${OUTCOME_SPACE[g.id] ?? ""}`}
                >
                  {g.outcome}
                </p>
              </div>
              <ul className="grid gap-x-12 lg:grid-cols-3">
                {g.services.map((s) => (
                  <Service
                    key={s.id}
                    service={s}
                    tick={TICKS[services.indexOf(s) % TICKS.length]}
                    checked={ticked.has(s.id)}
                    onToggle={() => toggle(s.id)}
                    labels={labels}
                  />
                ))}
              </ul>
            </div>
          </li>
        ))}
      </SheetStack>
      <div
        className={`bg-foreground text-background sticky bottom-0 z-20 px-5 sm:px-10 ${chosen.length ? "" : "hidden"}`}
      >
        <div className="flex items-center justify-between gap-4 py-3 text-[16px] font-medium">
          <p>
            {chosen.length === 1
              ? copy.tickedOne
              : copy.tickedMany.replace("{count}", String(chosen.length))}
          </p>
          <a
            href={mail}
            className="bg-pen shrink-0 px-5 py-3.5 leading-none text-white hover:underline"
          >
            {copy.send}
          </a>
        </div>
      </div>
    </>
  );
}
