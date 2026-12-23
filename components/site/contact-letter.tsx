"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";

import { CopyButton } from "./copy-button";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { whatsappHref } from "@/lib/content/contact";

type Texts = Dictionary["studio"]["contact"]["letter"];

const FIELDS = ["name", "project", "when", "budget"] as const;
type Field = (typeof FIELDS)[number];
type Answers = Record<Field, string>;

/** The letter as plain text. A blank left empty takes its sentence with it. */
function write(t: Texts, answers: Answers): string {
  const lines = FIELDS.flatMap((f) => {
    const answer = answers[f].trim().replace(/\.+$/, "");
    return answer ? [`${t.lines[f].text} ${answer}.`] : [];
  });
  return [t.hello, "", ...lines].join("\n");
}

/**
 * A letter with blanks that visitors fill in by hand. There is no server behind
 * it: the buttons open the visitor's own email app or WhatsApp with the letter
 * written out.
 */
export function ContactLetter({
  email,
  whatsapp,
  newTab,
  texts: t,
}: {
  email: string;
  whatsapp: string | null;
  /** Said to screen readers about the WhatsApp link. */
  newTab: string;
  texts: Texts;
}): ReactNode {
  const [answers, setAnswers] = useState<Answers>({
    name: "",
    project: "",
    when: "",
    budget: "",
  });
  const [sent, setSent] = useState<"email" | "whatsapp" | null>(null);
  const letter = write(t, answers);

  const send = (): void => {
    const name = answers.name.trim();
    const subject = name ? `${t.subject} ${t.from} ${name}` : t.subject;
    // Email apps want CRLF line ends.
    const body = letter.replaceAll("\n", "\r\n");
    window.location.assign(
      `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    );
    setSent("email");
  };

  return (
    <form
      aria-label={t.label}
      // Before the page is interactive this still opens an empty email. The
      // fields have no names, so nothing typed can end up in the address bar.
      action={`mailto:${email}`}
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      className="letter theme-paper bg-background border-pen relative border-2 p-6 sm:p-10"
    >
      <div className="stamp" data-sent={sent ?? undefined} aria-hidden="true">
        <div className="stamp-paper bg-pen">
          <Image src="/intro/chrome.webp" alt="" width={1200} height={1200} />
        </div>
        <svg viewBox="0 0 200 100" className="postmark text-foreground">
          <g fill="none" stroke="currentColor" strokeWidth="3">
            <circle cx="50" cy="50" r="44" />
            <circle cx="50" cy="50" r="30" />
            {[26, 42, 58, 74].map((y) => (
              <path
                key={y}
                d={`M96 ${y}q13-9 26 0t26 0t26 0t26 0`}
                strokeLinecap="round"
              />
            ))}
          </g>
        </svg>
      </div>

      <p className="text-[clamp(1.5rem,3vw,2.75rem)] leading-[1.1] font-black tracking-[-0.02em]">
        {t.hello}
      </p>
      <div className="mt-8 text-[clamp(1.375rem,2vw,1.875rem)] leading-[1.35] font-medium">
        {FIELDS.map((f) => {
          const props = {
            value: answers[f],
            placeholder: t.lines[f].example,
            maxLength: f === "project" ? 600 : 80,
            onChange: (e: { target: { value: string } }) => {
              setAnswers({ ...answers, [f]: e.target.value });
              setSent(null);
            },
          };
          return (
            <label key={f} className="blank">
              <span>{t.lines[f].text} </span>
              <span
                className="blank-line font-hand"
                data-value={`${answers[f] || t.lines[f].example} `}
              >
                {f === "project" ? (
                  <textarea rows={1} {...props} />
                ) : (
                  <input
                    type="text"
                    size={1}
                    autoComplete={f === "name" ? "name" : "off"}
                    {...props}
                  />
                )}
              </span>
            </label>
          );
        })}
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
        <button
          type="submit"
          className="bg-pen hover:bg-foreground hover:text-background px-6 py-4 text-[18px] leading-none font-medium text-white transition-colors"
        >
          {t.send}
        </button>
        {whatsapp ? (
          <a
            href={whatsappHref(whatsapp, letter)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setSent("whatsapp")}
            className="border-foreground hover:bg-foreground hover:text-background border-2 px-6 py-3.5 text-[18px] leading-none font-medium transition-colors"
          >
            {t.whatsapp}
            <span className="sr-only"> ({newTab})</span>
          </a>
        ) : null}
        <CopyButton
          text={letter}
          labels={t}
          className="py-2 text-[16px] font-medium underline decoration-2 underline-offset-[6px] hover:no-underline"
        />
      </div>
      <p
        role="status"
        className="text-muted-foreground mt-5 max-w-[34rem] text-[16px] leading-[1.45]"
      >
        {sent ? t.sent[sent] : t.how}
      </p>
    </form>
  );
}
