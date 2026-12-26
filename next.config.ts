import type { NextConfig } from "next";

/** The site was several pages before it became one: old address, new section.
 *  These also catch files, so public/ must have no folder with such a name. */
const OLD_PAGES = {
  projects: "work",
  services: "services",
  about: "about",
  mentoring: "mentoring",
};

const nextConfig: NextConfig = {
  productionBrowserSourceMaps: false,
  reactStrictMode: true,
  // Never Vercel's image optimizer: past the plan's monthly limit it answers
  // 402, and the headers below let browsers keep that answer. Photos use
  // components/site/picture.tsx, which has its sizes ready made.
  images: { unoptimized: true },
  // Files in public/ are otherwise checked again on every visit, and the hero
  // alone has 48 pictures. To replace one within a day, give it a new name.
  headers: async () => [
    {
      source: "/:folder(hero|intro|ai|contact|robots|work|logos)/:file*",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=86400, stale-while-revalidate=2592000",
        },
      ],
    },
  ],
  redirects: () =>
    Object.entries(OLD_PAGES).map(([page, section]) => ({
      // With or without a language in front, in one hop.
      source: `/:lang(en|ar)?/${page}/:rest*`,
      destination: `/en#${section}`,
      permanent: true,
    })),
};

export default nextConfig;
