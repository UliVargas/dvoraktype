import type { FingerName, LayoutVariant } from "./keyboard-types";
import { getKeyCodesForChar, getLayoutDefinition } from "./layout-registry";

/**
 * Keys to press for `char`, by event.code, with the finger that presses each:
 * its dead key first when it needs one. A shifted key also marks the Shift of
 * the opposite hand, which is the one touch typists hold.
 */
export function keysToPress(
  variant: LayoutVariant,
  char: string,
): Map<string, FingerName> {
  const { layout, deadKeyCompositions } = getLayoutDefinition(variant);
  const keys = Object.values(layout.rows).flat();
  const marks = new Map<string, FingerName>();

  for (const symbol of deadKeyCompositions[char] ?? [char]) {
    const [code] = getKeyCodesForChar(variant, symbol);
    const key = keys.find((k) => k.code === code);
    if (!key) continue;
    marks.set(key.code, key.finger);
    if (key.key === symbol) continue;
    if (key.finger.startsWith("left")) marks.set("ShiftRight", "right-pinky");
    else marks.set("ShiftLeft", "left-pinky");
  }
  return marks;
}
