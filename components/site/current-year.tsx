"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const never = (): (() => void) => () => {};

/**
 * This year, by the visitor's clock. Pages are prerendered, so a year worked
 * out on the server would stay at the year of the last deploy.
 */
export function CurrentYear({ built }: { built: number }): ReactNode {
  return useSyncExternalStore(
    never,
    () => new Date().getFullYear(),
    () => built
  );
}
