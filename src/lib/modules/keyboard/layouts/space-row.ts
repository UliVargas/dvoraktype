import type { KeyDef } from "../keyboard-types";

/** The same space bar on every layout. */
export const spaceRow: readonly KeyDef[] = [
  {
    key: " ",
    shiftKey: undefined,
    finger: "thumb",
    row: "space",
    position: 0,
    widthMultiplier: 6,
    code: "Space",
  },
] as const;
