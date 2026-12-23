import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { PERSON } from "@/lib/content/contact";
import { LOCALES, type Locale } from "@/lib/i18n";

export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";
export const alt = `${PERSON.name}: "very good" crossed out and corrected to "excellent", next to a robot in profile`;

/** Without this the card renders on demand instead of at build time. */
export function generateStaticParams(): { lang: Locale }[] {
  return LOCALES.map((lang) => ({ lang }));
}

/** The card people see when the site is shared: a picture of the hero. */
export default async function OpengraphImage(): Promise<Response> {
  const card = await readFile(join(process.cwd(), "public/og.jpg"));
  return new Response(new Uint8Array(card), {
    headers: { "Content-Type": contentType },
  });
}
