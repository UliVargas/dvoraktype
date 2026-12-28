// xkeyboard-config, symbols/latam, variant "dvorak" (commit b86177c2): Spanish
// Dvorak except for these six punctuation keys.
import type { KeyDef, KeyboardLayout } from "../keyboard-types";
import { esDvorakLayout } from "./es-dvorak-xkb";
import { spaceRow } from "./space-row";

const latamOverrides: Readonly<
  Record<string, Pick<KeyDef, "key" | "shiftKey">>
> = {
  Backquote: { key: "|", shiftKey: "°" },
  Digit3: { key: "3", shiftKey: "#" },
  Equal: { key: "¿", shiftKey: "¡" },
  BracketLeft: { key: "´", shiftKey: "¨" },
  Quote: { key: "{", shiftKey: "[" },
  Backslash: { key: "}", shiftKey: "]" },
};

const withLatamOverrides = (row: readonly KeyDef[]): readonly KeyDef[] =>
  row.map((keyDef) => ({ ...keyDef, ...latamOverrides[keyDef.code] }));

const { number, top, home, bottom } = esDvorakLayout.rows;

export const latamDvorakLayout: KeyboardLayout = {
  name: "Dvorak Latinoamérica",
  variant: "latam-dvorak-xkb",
  rows: {
    number: withLatamOverrides(number),
    top: withLatamOverrides(top),
    home: withLatamOverrides(home),
    bottom: withLatamOverrides(bottom),
    space: spaceRow,
  },
};
