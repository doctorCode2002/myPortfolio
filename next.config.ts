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
  redirects: () =>
    Object.entries(OLD_PAGES).map(([page, section]) => ({
      // With or without a language in front, in one hop.
      source: `/:lang(en|ar)?/${page}/:rest*`,
      destination: `/en#${section}`,
      permanent: true,
    })),
};

export default nextConfig;
