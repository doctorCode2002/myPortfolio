/**
 * The projects in the work section, in display order. The words live in the
 * dictionaries (home.proof, projects.items, work.cases) and the screenshot is
 * public/work/<id>.webp.
 */

export type ProjectId = "waco" | "bilahodoud" | "teryaq" | "khidmty" | "saleh";

export type Project = { id: ProjectId; href: string };

export const PROJECTS: readonly Project[] = [
  { id: "waco", href: "https://waco.sa" },
  { id: "bilahodoud", href: "https://bilahodoud.org" },
  { id: "teryaq", href: "https://teryaq-med.com" },
  { id: "khidmty", href: "https://khidmty.com" },
  { id: "saleh", href: "https://salehaburayya.com" },
] as const;
