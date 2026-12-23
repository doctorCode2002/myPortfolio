"use client";

import { useId, useState, type ReactNode } from "react";

import { QuoteSlip } from "./quote-slip";

export type Voice = {
  id: string;
  name: string;
  /** Role, and company where it says something. */
  role: string;
  quote: string;
  mark: string;
  site?: string | undefined;
};

/**
 * What clients say, one at a time in large type, with everyone's name below to
 * pick from. Without JavaScript the quotes simply follow each other (globals.css
 * under "voices").
 */
export function Voices({
  voices,
  labels,
}: {
  voices: Voice[];
  labels: { site: string; newTab: string };
}): ReactNode {
  const id = useId();
  const [on, setOn] = useState(0);

  return (
    <div className="voices">
      <div id={id} aria-live="polite" className="voices-quotes">
        {voices.map((v, i) => (
          <figure key={v.id} data-on={i === on || undefined} className="voice">
            <QuoteSlip size="huge" quote={v.quote} mark={v.mark} />
            <figcaption className="voice-by text-[16px] leading-[1.45] font-medium">
              <span className="voice-name">
                {v.name}, {v.role}
              </span>
              {v.site && (
                <a
                  href={v.site}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block py-1 underline decoration-2 underline-offset-[6px] hover:no-underline"
                >
                  {labels.site}
                  <span className="sr-only">
                    : {v.name} ({labels.newTab})
                  </span>
                </a>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
      <ul className="voices-names">
        {voices.map((v, i) => (
          <li key={v.id}>
            <button
              type="button"
              aria-pressed={i === on}
              aria-controls={id}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)}
              onClick={() => setOn(i)}
              className="voice-pick"
            >
              <span className="block text-[clamp(1.125rem,1.7vw,1.625rem)] leading-[1.15] font-black tracking-[-0.015em]">
                {v.name}
              </span>
              <span className="mt-1 block text-[16px] leading-[1.35] font-medium">
                {v.role}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
