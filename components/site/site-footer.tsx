import type { ReactNode } from "react";

import { Barcode } from "./barcode";
import { ContactLetter } from "./contact-letter";
import { CopyButton } from "./copy-button";
import { CurrentYear } from "./current-year";
import { ReachingHands } from "./reaching-hands";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { Correction } from "@/components/home/correction";
import {
  CONTACT_LINKS,
  EMAIL,
  WHATSAPP_NUMBER,
  whatsappHref,
} from "@/lib/content/contact";

type Studio = Dictionary["studio"];

const LINK =
  "inline-block py-2 text-[16px] font-medium underline decoration-2 underline-offset-[6px] hover:no-underline";

/**
 * Contact and footer, on every page. Social links open in a new tab (and say so
 * to screen readers); WhatsApp shows while a number is configured.
 */
export function SiteFooter({ studio }: { studio: Studio }): ReactNode {
  const c = studio.contact;
  const year = new Date().getFullYear();

  // Each section is its own layer (81), under the header (90).
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="theme-pen glow-rise font-brand bg-background relative z-[81] overflow-x-clip px-5 pt-16 pb-8 sm:px-10 sm:pt-24"
    >
      <ReachingHands />

      <div className="mt-14 sm:mt-20">
        <Correction as="h2" id="contact-heading" size="huge" {...c.fix} />
      </div>

      <div className="wide:grid-cols-[4fr_8fr] wide:gap-12 mt-16 grid grid-cols-[minmax(0,1fr)] gap-10 sm:mt-28">
        <div className="max-w-[34rem]">
          <p className="text-[clamp(1.125rem,2vw,1.5rem)] leading-[1.35] font-medium">
            {c.body}
          </p>
          {WHATSAPP_NUMBER ? (
            <a
              href={whatsappHref(WHATSAPP_NUMBER)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${LINK} mt-4`}
            >
              {c.whatsapp}
              <span className="sr-only"> ({c.opensInNewTab})</span>
            </a>
          ) : null}
        </div>
        <ContactLetter
          email={EMAIL}
          whatsapp={WHATSAPP_NUMBER}
          newTab={c.opensInNewTab}
          texts={c.letter}
        />
      </div>

      <div className="contact-email mt-24 sm:mt-40">
        <a href={`mailto:${EMAIL}`} className="contact-address">
          {EMAIL}
        </a>
        <div className="mt-3 flex flex-wrap gap-x-7">
          <CopyButton text={EMAIL} labels={c.email} className={LINK} />
          {WHATSAPP_NUMBER ? (
            <a
              href={whatsappHref(WHATSAPP_NUMBER)}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK}
            >
              {c.whatsapp}
              <span className="sr-only"> ({c.opensInNewTab})</span>
            </a>
          ) : null}
        </div>
      </div>

      <footer className="border-line mt-16 flex flex-wrap items-end justify-between gap-x-12 gap-y-8 border-t pt-8 text-[16px] leading-[1.45] font-medium sm:mt-24">
        <div>
          <Barcode className="h-9" />
          <p className="mt-4">
            © <CurrentYear built={year} /> {studio.brand.name}
          </p>
          <p>{studio.brand.location}</p>
        </div>
        <nav aria-label={studio.footer.social}>
          <ul className="flex flex-wrap gap-x-7">
            {CONTACT_LINKS.map((s) => (
              <li key={s.id}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={LINK}
                >
                  {s.label}
                  <span className="sr-only"> ({c.opensInNewTab})</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="#top" className={LINK}>
          {studio.footer.backToTop}
        </a>
      </footer>
    </section>
  );
}
