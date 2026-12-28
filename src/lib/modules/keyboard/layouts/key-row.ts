import type { FingerName, KeyDef, KeyRow } from "../keyboard-types";

/**
 * `code` is the physical key (event.code): browsers don't tell which key was
 * pressed through event.key when it is a dead one.
 */
export const typingKey = (
  row: KeyRow,
  position: number,
  key: string,
  shiftKey: string,
  finger: FingerName,
  code: string,
  widthMultiplier = 1,
): KeyDef => ({ key, shiftKey, finger, row, position, widthMultiplier, code });

/** Tab, Enter, Shift...: drawn, but never part of an exercise. */
export const controlKey = (
  row: KeyRow,
  position: number,
  key: string,
  code: string,
  widthMultiplier: number,
): KeyDef => ({
  key,
  shiftKey: undefined,
  finger: "none",
  row,
  position,
  widthMultiplier,
  code,
});
