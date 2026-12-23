import type { ReactNode } from "react";

import { ServiceChecklist, type ChecklistGroup } from "./service-checklist";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { SERVICE_GROUPS, servicesIn } from "@/lib/content/services";

/** The nine services as a paper checklist the visitor can fill in and send. */
export function HomeServices({ dict }: { dict: Dictionary }): ReactNode {
  const c = dict.home.checklist;
  const { groups, items } = dict.studio.services;
  const details = dict.servicesPage.items;

  const list: ChecklistGroup[] = SERVICE_GROUPS.map((g) => ({
    id: g,
    title: groups[g].title,
    outcome: groups[g].outcome,
    services: servicesIn(g).map((id) => ({
      id,
      title: items[id].title,
      body: items[id].body,
      deliverables: details[id].deliverables,
      timeline: details[id].timeline,
    })),
  }));

  // Each section is its own layer (81), under the header (90).
  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="theme-paper font-brand bg-background relative z-[81]"
    >
      <ServiceChecklist
        heading={
          <>
            <h2
              id="services-title"
              className="max-w-[9ch] text-[clamp(2.75rem,9vw,9rem)] leading-[0.92] font-black tracking-[-0.035em]"
            >
              {c.title}
            </h2>
            <p className="font-hand text-mark mt-4 origin-left -rotate-3 text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.9]">
              {c.note}
            </p>
          </>
        }
        groups={list}
        copy={c}
        labels={{
          deliverables: dict.servicesPage.labels.deliverables,
          timeline: dict.servicesPage.labels.timeline,
        }}
      />
    </section>
  );
}
