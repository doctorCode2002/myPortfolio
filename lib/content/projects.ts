import type { ServiceId } from "./services";

/**
 * Locale-neutral project data. Prose (title, description) lives in the
 * dictionaries under `projects.items.<id>`; the category label under
 * `studio.projects.categories.<id>`.
 *
 * Order is the display order. `featured` projects lead the home page and the
 * work index at full width.
 */

export type ProjectId = "waco" | "bilahodoud" | "teryaq" | "khidmty" | "saleh";

export type Project = {
  id: ProjectId;
  href: string;
  image: string;
  /**
   * Presentation image: the real screenshot framed on the Obsidian backdrop,
   * always 1920×1080 (see public/assets/work/README.md).
   */
  ratio: number;
  frameworks: readonly string[];
  /** Services this project demonstrates — drives the Services ↔ Work links. */
  services: readonly ServiceId[];
  year: string;
  featured?: boolean;
};

export const PROJECTS: readonly Project[] = [
  {
    id: "waco",
    href: "https://waco.sa",
    image: "/assets/work/waco.webp",
    ratio: 16 / 9,
    frameworks: ["Next.js", "Laravel", "Filament", "GSAP"],
    services: ["web", "uiux", "animation"],
    year: "2026",
    featured: true,
  },
  {
    id: "bilahodoud",
    href: "https://bilahodoud.org",
    image: "/work/bilahodoud.webp",
    ratio: 16 / 10,
    frameworks: ["Next.js", "Payload", "GSAP"],
    services: ["web", "uiux"],
    year: "2026",
  },
  {
    id: "teryaq",
    href: "https://teryaq-med.com",
    image: "/assets/work/teryaq.webp",
    ratio: 16 / 9,
    frameworks: ["Next.js", "Drizzle", "PostgreSQL", "Motion"],
    services: ["web", "uiux"],
    year: "2026",
    featured: true,
  },
  {
    id: "khidmty",
    href: "https://khidmty.com",
    image: "/assets/work/khidmty.webp",
    ratio: 16 / 9,
    frameworks: ["Next.js", "Supabase", "shadcn/ui"],
    services: ["web", "uiux"],
    year: "2026",
  },
  {
    id: "saleh",
    href: "https://salehaburayya.com",
    image: "/assets/work/saleh.webp",
    ratio: 16 / 9,
    frameworks: ["React", "Tailwind CSS", "GSAP"],
    services: ["web", "animation"],
    year: "2026",
  },
] as const;

export const FEATURED_COUNT = 4;
