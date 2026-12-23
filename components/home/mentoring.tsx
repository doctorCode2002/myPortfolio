import type { ReactNode } from "react";

import { Course } from "./course";
import type { Dictionary } from "@/app/[lang]/dictionaries";

const STUDENTS = [
  "tasneemB",
  "tayma",
  "nourAldin",
  "saja",
  "nour",
  "shahd",
  "tasneemM",
] as const;

/** Mentoring: what I teach, what students say, and an invitation. */
export function HomeMentoring({ dict }: { dict: Dictionary }): ReactNode {
  const quotes = STUDENTS.map((id) => ({ id, ...dict.mentoring.items[id] }));

  // Each section is its own layer (81), under the header (90).
  return (
    <section
      id="mentoring"
      aria-labelledby="mentoring-title"
      className="theme-paper font-brand bg-background relative z-[81]"
    >
      <Course id="mentoring-title" copy={dict.home.mentoring} quotes={quotes} />
    </section>
  );
}
