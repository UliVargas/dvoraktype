import { createContext } from "svelte";
import type { LayoutVariant } from "../keyboard-types";

/** The layout the visitor practises on, saved in their anonymous session. */
export class LayoutPreference {
  variant: LayoutVariant = $state()!;

  constructor(initial: LayoutVariant) {
    this.variant = initial;
  }

  async change(variant: LayoutVariant) {
    this.variant = variant;
    try {
      await fetch("/api/layout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variant }),
        keepalive: true,
      });
    } catch {
      // Offline: the choice still applies to this visit
    }
  }
}

export const [getLayoutPreference, setLayoutPreference] =
  createContext<LayoutPreference>();
