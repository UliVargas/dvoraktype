import { esDvorakLayout } from "./layouts/es-dvorak-xkb";
import { latamDvorakLayout } from "./layouts/latam-dvorak-xkb";
import { usDvorakIntlLayout } from "./layouts/us-dvorak-intl";
import {
  ES_DVORAK_XKB,
  LATAM_DVORAK_XKB,
  US_DVORAK_INTL,
  type LayoutVariantConfig,
} from "./layout-metadata";
import type { KeyboardLayout, LayoutVariant } from "./keyboard-types";

export interface LayoutDefinition {
  readonly layout: KeyboardLayout;
  // Character → keys pressed in sequence to type it (dead key first).
  readonly deadKeyCompositions: Readonly<Record<string, readonly string[]>>;
  readonly config: LayoutVariantConfig;
  readonly menuLabel: string;
  // Typed through OS combinations (AltGr/Option) the on-screen keyboard can't show
  readonly unsupportedChars: readonly string[];
}

// ─── Registry ───

// The dead key comes first
function accentCompositions(acute: string, diaeresis: string) {
  const compositions: Record<string, string[]> = {};
  for (const [accented, base] of [
    ["á", "a"],
    ["é", "e"],
    ["í", "i"],
    ["ó", "o"],
    ["ú", "u"],
    ["Á", "A"],
    ["É", "E"],
    ["Í", "I"],
    ["Ó", "O"],
    ["Ú", "U"],
  ]) {
    compositions[accented] = [acute, base];
  }
  compositions["ü"] = [diaeresis, "u"];
  compositions["Ü"] = [diaeresis, "U"];
  return compositions;
}

// A new layout also needs its KeyboardLayout and its id in LayoutVariant
const LAYOUT_REGISTRY = {
  "es-dvorak-xkb": {
    layout: esDvorakLayout,
    deadKeyCompositions: accentCompositions("´", "¨"),
    config: ES_DVORAK_XKB,
    menuLabel: "Dvorak Español",
    unsupportedChars: [],
  },
  "us-dvorak-intl": {
    layout: usDvorakIntlLayout,
    deadKeyCompositions: {
      ...accentCompositions("'", '"'),
      ñ: ["~", "n"],
      Ñ: ["~", "N"],
    },
    config: US_DVORAK_INTL,
    menuLabel: "Dvorak US Int.",
    unsupportedChars: ["¿", "¡"],
  },
  "latam-dvorak-xkb": {
    layout: latamDvorakLayout,
    deadKeyCompositions: accentCompositions("´", "¨"),
    config: LATAM_DVORAK_XKB,
    menuLabel: "Dvorak Latam",
    unsupportedChars: [],
  },
} as const satisfies Record<LayoutVariant, LayoutDefinition>;

export const DEFAULT_LAYOUT: LayoutVariant = "es-dvorak-xkb";

export const LAYOUT_VARIANT_IDS = Object.keys(
  LAYOUT_REGISTRY,
) as readonly LayoutVariant[];

export function isLayoutVariant(value: unknown): value is LayoutVariant {
  return (
    typeof value === "string" &&
    (LAYOUT_VARIANT_IDS as readonly string[]).includes(value)
  );
}

// Unknown ids get the default layout
export function getLayoutDefinition(variant: string): LayoutDefinition {
  return LAYOUT_REGISTRY[isLayoutVariant(variant) ? variant : DEFAULT_LAYOUT];
}

// ─── Keys of a character ───

const charToCodeCache = new Map<LayoutVariant, ReadonlyMap<string, string>>();

function charToCode(variant: LayoutVariant): ReadonlyMap<string, string> {
  let map = charToCodeCache.get(variant);
  if (!map) {
    const { rows } = LAYOUT_REGISTRY[variant].layout;
    const built = new Map<string, string>();
    for (const row of Object.values(rows)) {
      for (const keyDef of row) {
        built.set(keyDef.key, keyDef.code);
        if (keyDef.shiftKey) built.set(keyDef.shiftKey, keyDef.code);
      }
    }
    charToCodeCache.set(variant, built);
    map = built;
  }
  return map;
}

// event.code values, in the order they are pressed
export function getKeyCodesForChar(
  variant: LayoutVariant,
  char: string,
): string[] {
  if (!char) return [];
  const codes = charToCode(getLayoutDefinition(variant).layout.variant);
  const sequence = getLayoutDefinition(variant).deadKeyCompositions[char];
  if (sequence) {
    return sequence.map((c) => codes.get(c)).filter((c): c is string => !!c);
  }
  const code = codes.get(char);
  return code ? [code] : [];
}
