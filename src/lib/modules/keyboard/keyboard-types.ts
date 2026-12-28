export type LayoutVariant =
  "es-dvorak-xkb" | "us-dvorak-intl" | "latam-dvorak-xkb";

export type FingerName =
  | "left-pinky"
  | "left-ring"
  | "left-middle"
  | "left-index"
  | "right-index"
  | "right-middle"
  | "right-ring"
  | "right-pinky"
  | "thumb"
  | "none";

export type KeyRow = "number" | "top" | "home" | "bottom" | "space";

export interface KeyDef {
  readonly key: string;
  readonly shiftKey?: string;
  readonly finger: FingerName;
  readonly row: KeyRow;
  readonly position: number;
  readonly widthMultiplier: number;
  readonly code: string;
}

export interface KeyboardLayout {
  readonly name: string;
  readonly variant: LayoutVariant;
  readonly rows: {
    readonly number: readonly KeyDef[];
    readonly top: readonly KeyDef[];
    readonly home: readonly KeyDef[];
    readonly bottom: readonly KeyDef[];
    readonly space: readonly KeyDef[];
  };
}
