import type { LayoutVariant } from "./keyboard-types";

export interface LayoutVariantConfig {
  readonly variant: LayoutVariant;
  readonly displayName: string;
  readonly description: string;
  readonly platforms: readonly string[];
  readonly notes: string;
}

export const ES_DVORAK_XKB: LayoutVariantConfig = {
  variant: "es-dvorak-xkb",
  displayName: "Dvorak Español (XKB)",
  description: "Distribución Dvorak del sistema XKB de Linux para español.",
  platforms: ["Linux (X11)", "Linux (Wayland/XKB)"],
  notes:
    "R está en la fila guía y H en la fila superior. La ñ y la ç tienen tecla " +
    "propia, y los acentos se escriben con la tecla muerta ´ a la derecha de la S.",
} as const;

export const US_DVORAK_INTL: LayoutVariantConfig = {
  variant: "us-dvorak-intl",
  displayName: "Dvorak US Internacional",
  description:
    "Distribución Dvorak estadounidense con teclas muertas para caracteres internacionales.",
  platforms: ["macOS", "Windows", "Linux"],
  notes:
    "H está en la fila guía y R en la fila superior. Los acentos se escriben con " +
    "la tecla muerta ' seguida de la vocal, la ü con \" + u, la ñ con ~ + n, " +
    "y ¿ y ¡ con AltGr u Option.",
} as const;

export const LATAM_DVORAK_XKB: LayoutVariantConfig = {
  variant: "latam-dvorak-xkb",
  displayName: "Dvorak Latinoamérica (XKB)",
  description:
    "Distribución Dvorak del sistema XKB de Linux para español latinoamericano.",
  platforms: ["Linux (X11)", "Linux (Wayland/XKB)"],
  notes:
    "Letras iguales al Dvorak español (R en la fila guía, H en la superior). " +
    "¿ y ¡ están junto al 0, " +
    "y los acentos (´) y la diéresis (¨) son teclas muertas a la derecha de la L.",
} as const;
