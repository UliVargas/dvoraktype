import type { KeyDef } from "../keyboard-types";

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
