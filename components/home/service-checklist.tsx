"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { TICKS } from "./hero-art";
import { ServiceStage } from "./service-robot";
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

type Labels = { deliverables: string; timeline: string };

/** Where the wall stands beside the list (same query in globals.css). */
const BESIDE = "(min-width: 1024px) and (min-aspect-ratio: 1/1)";

function Service({
  service: s,
  tick,
  checked,
  onToggle,
  onPoint,
  labels,
}: {
  service: ChecklistService;
  tick: string | undefined;
  checked: boolean;
  onToggle: () => void;
  onPoint: () => void;
  labels: Labels;
}): ReactNode {
  return (
    <li
      data-service=""
      onPointerEnter={(e) => e.pointerType === "mouse" && onPoint()}
      onFocus={(e) => e.target.matches(":focus-visible") && onPoint()}
      className="border-line relative border-t"
    >
      <label className="group hover:text-mark grid cursor-pointer grid-cols-[2.25rem_1fr] items-center gap-x-4 py-3 pr-12 transition-colors">
        <input
          type="checkbox"
          checked={checked}
          onChange={onToggle}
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
        <span className="text-[clamp(1.375rem,2vw,1.875rem)] leading-[1.05] font-black tracking-[-0.02em]">
          {s.title}
        </span>
      </label>
      <details className="group/more pl-[3.25rem]">
        <summary className="text-mark absolute top-2 right-0 grid size-11 cursor-pointer list-none place-items-center text-[28px] leading-none font-black [&::-webkit-details-marker]:hidden">
          <span className="sr-only">
            {labels.deliverables}: {s.title}
          </span>
          <span
            aria-hidden="true"
            className="transition-transform group-open/more:rotate-45"
          >
            +
          </span>
        </summary>
        <div className="max-w-[34rem] pb-6 text-[16px] leading-[1.45] font-medium">
          <p>{s.body}</p>
          <p className="mt-4 font-black">{labels.deliverables}</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {s.deliverables.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <p className="mt-4">
            {labels.timeline}: <strong>{s.timeline}</strong>
          </p>
        </div>
      </details>
    </li>
  );
}

/**
 * The nine services on one list, beside a blue wall with the robot that does
 * the service you point at. Real checkboxes, ticked in pen. Ticking works
 * without JavaScript; with it, a bar at the foot of the screen turns the ticks
 * into an email.
 */
export function ServiceChecklist({
  heading,
  groups,
  copy,
  labels,
}: {
  heading: ReactNode;
  groups: ChecklistGroup[];
  copy: Dictionary["home"]["checklist"];
  labels: Labels;
}): ReactNode {
  const list = useRef<HTMLDivElement>(null);
  const [ticked, setTicked] = useState<ReadonlySet<ServiceId>>(new Set());
  const [hops, setHops] = useState(0);
  const services = groups.flatMap((g) => g.services);
  const [on, setOn] = useState<ServiceId | undefined>(services[0]?.id);

  // With the wall above the list, the service being read calls its robot.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const rows = [...el.querySelectorAll("[data-service]")];
    const ids = groups.flatMap((g) => g.services.map((s) => s.id));
    const reading = new IntersectionObserver(
      (entries) => {
        if (matchMedia(BESIDE).matches) return;
        const row = entries.find((e) => e.isIntersecting)?.target;
        if (row) setOn(ids[rows.indexOf(row)]);
      },
      { rootMargin: "-62% 0px -37% 0px" }
    );
    rows.forEach((row) => reading.observe(row));
    return () => reading.disconnect();
  }, [groups]);

  const toggle = (id: ServiceId): void => {
    setOn(id);
    if (!ticked.has(id)) setHops((n) => n + 1);
    setTicked((was) => {
      const now = new Set(was);
      if (!now.delete(id)) now.add(id);
      return now;
    });
  };

  const current = services.find((s) => s.id === on);
  const group = groups.find((g) => g.services.some((s) => s.id === on));
  const chosen = services.filter((s) => ticked.has(s.id));
  const body = `${copy.greeting}\n${chosen.map((s) => `- ${s.title}`).join("\n")}\n\n${copy.closing}\n`;
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent(copy.subject)}&body=${encodeURIComponent(body)}`;

  return (
    <>
      <div className="services">
        <div className="services-title">{heading}</div>
        <ServiceStage
          groups={groups}
          group={group?.id}
          on={on}
          body={current?.body ?? ""}
          hops={hops}
        />
        <div ref={list} className="services-list">
          {groups.map((g) => (
            <div
              key={g.id}
              role="group"
              aria-labelledby={`group-${g.id}`}
              className="services-group"
            >
              <div>
                <h3
                  id={`group-${g.id}`}
                  className="text-[22px] leading-[1.15] font-black tracking-[-0.015em]"
                >
                  {g.title}
                </h3>
                <p className="mt-1 text-[16px] leading-[1.45] font-medium">
                  {g.outcome}
                </p>
              </div>
              <ul className="border-line border-b">
                {g.services.map((s) => (
                  <Service
                    key={s.id}
                    service={s}
                    tick={TICKS[services.indexOf(s) % TICKS.length]}
                    checked={ticked.has(s.id)}
                    onToggle={() => toggle(s.id)}
                    onPoint={() => setOn(s.id)}
                    labels={labels}
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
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
