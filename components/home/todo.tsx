import type { ReactNode } from "react";

import { TodoStage } from "./todo-stage";
import type { Dictionary } from "@/app/[lang]/dictionaries";

/** AI automation: the visitor's to-do list, crossed out by the robot. */
export function HomeTodo({ dict }: { dict: Dictionary }): ReactNode {
  // z-81 lifts it above the film grain (80), like the hero.
  return (
    <section
      id="ai"
      aria-labelledby="ai-title"
      className="theme-paper font-brand bg-background relative z-[81]"
    >
      <TodoStage copy={dict.home.todo} />
    </section>
  );
}
