"use client";

import { useEffect, useState } from "react";

/** Sections shown in the header and the mobile menu, in page order. */
export const NAV_SECTIONS = ["work", "services", "about", "mentoring"] as const;
export type NavSection = (typeof NAV_SECTIONS)[number];

/** Every section by its id, and which link stands for it. */
const LINK_FOR: Record<string, NavSection | "contact"> = {
  work: "work",
  services: "services",
  ai: "services",
  about: "about",
  mentoring: "mentoring",
  contact: "contact",
};

/** The section in the middle of the screen; "home" above the first one. */
export function useActiveSection(): NavSection | "contact" | "home" {
  const [id, setId] = useState<string | null>(null);

  useEffect(() => {
    const middle = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          setId((now) =>
            isIntersecting ? target.id : now === target.id ? null : now
          );
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    for (const section of Object.keys(LINK_FOR)) {
      const el = document.getElementById(section);
      if (el) middle.observe(el);
    }
    return () => middle.disconnect();
  }, []);

  return (id && LINK_FOR[id]) || "home";
}
