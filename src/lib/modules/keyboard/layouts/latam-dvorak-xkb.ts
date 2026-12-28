// ---------------------------------------------------------------------------
// Distribución Dvorak Latinoamericana (XKB)
// Fuente: xkeyboard-config, symbols/latam, variante "dvorak"
//   ("Spanish (Latin American, Dvorak)"), commit b86177c2 (2023-07-04).
//
// Es idéntica al Dvorak español salvo seis teclas de puntuación, así que se
// deriva de él y solo se sobrescriben esas teclas (mismos dedos y posiciones):
// - Backquote:    | °   (ES: º ª)
// - Digit3 Shift: #     (ES: ·)
// - Equal:        ¿ ¡   (ES: ¡ ¿)
// - BracketLeft:  ´ ¨   teclas muertas (ES: ` ^)
// - Quote:        { [   (ES: ´ ¨)
// - Backslash:    } ]   (ES: ç Ç)
// ---------------------------------------------------------------------------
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
