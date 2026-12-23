export const EMAIL = "mohammeda.abutaleb@gmail.com";

export const CV_PATH = "/assets/CV.pdf";

/**
 * WhatsApp number in international format, digits only (e.g. "9665XXXXXXXX").
 * Gulf clients strongly prefer WhatsApp for first contact; the buttons render
 * only when this is set.
 */
export const WHATSAPP_NUMBER: string | null = "972592607179";

export function whatsappHref(number: string, text?: string): string {
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${number}${q}`;
}

export type SocialId = "linkedin" | "github" | "instagram";

export type Social = {
  id: SocialId;
  href: string;
  /** Accessible label; not translated — these are proper nouns. */
  label: string;
};

export const SOCIALS: readonly Social[] = [
  {
    id: "linkedin",
    href: "https://www.linkedin.com/in/mohammed2002",
    label: "LinkedIn",
  },
  {
    id: "github",
    href: "https://github.com/doctorCode2002",
    label: "GitHub",
  },
  {
    id: "instagram",
    href: "https://www.instagram.com/mohammedabu.taleb/",
    label: "Instagram",
  },
] as const;

/** The links in the menu and the footer: WhatsApp first, while it is set. */
export const CONTACT_LINKS: readonly {
  id: string;
  href: string;
  label: string;
}[] = [
  ...(WHATSAPP_NUMBER
    ? [
        {
          id: "whatsapp",
          href: whatsappHref(WHATSAPP_NUMBER),
          label: "WhatsApp",
        },
      ]
    : []),
  ...SOCIALS,
];

/** Structured-data identity, mirrored from the previous site's src/lib/site.js. */
export const PERSON = {
  name: "Mohammed Ashraf",
  /** The other name people search for; it is also the domain. */
  alternateName: "Mohammed Abu Taleb",
  jobTitle: "Designer & Full-Stack Developer",
  sameAs: SOCIALS.map((s) => s.href),
  knowsAbout: [
    "React",
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "GSAP",
    "Supabase",
    "Logo design",
    "Visual identity",
    "Video editing",
    "Mobile development",
    "AI automation",
  ],
} as const;

export const SERVICE_IDS = ["web", "design", "motion"] as const;
export type ServiceId = (typeof SERVICE_IDS)[number];

// The bento imagery moved to lib/content/about.ts when the Home About section
// was replaced by the dedicated /about page.
