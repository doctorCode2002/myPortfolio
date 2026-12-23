import type { ReactNode } from "react";

import { HeroScene } from "./hero-scene";
import { HeroWords } from "./hero-words";
import type { Dictionary } from "@/app/[lang]/dictionaries";

/**
 * The identity in one picture: "very good" crossed out and corrected to
 * "excellent" in blue pen, with the chrome stroke running to the robot. Sizes are in
 * globals.css under "hero".
 */
export function HomeHero({ dict }: { dict: Dictionary }): ReactNode {
  const h = dict.home.hero;

  // z-81 lifts it above the film grain (80), which would dirty the white.
  return (
    <section className="hero theme-white font-brand bg-background wide:justify-between relative z-[81] flex flex-col overflow-hidden px-5 pt-[88px] pb-8 sm:px-10 sm:pt-24">
      <HeroWords label={h.artLabel} />
      <HeroScene />

      <div className="wide:mt-0 wide:max-w-[30.5rem] relative mt-3 sm:max-w-[21.5rem]">
        <h1 className="text-[min(22px,4.9vw)] leading-[1.15] font-black tracking-[-0.015em]">
          {h.headline}
        </h1>
        <p className="mt-2 text-[16px] leading-[1.45] font-medium">{h.intro}</p>
      </div>
    </section>
  );
}
