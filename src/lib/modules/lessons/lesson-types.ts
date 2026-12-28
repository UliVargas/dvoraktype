import type { LayoutVariant } from "../keyboard/keyboard-types";

export type ExerciseType = "letters" | "words" | "sentences";

export interface Exercise {
  readonly id: string;
  readonly type: ExerciseType;
  readonly content: string;
}

export type Language = "es" | "en";

/** Replacements for a lesson on a layout whose keys sit elsewhere. */
export interface LessonLayoutOverride {
  readonly description?: string;
  readonly keys?: readonly string[];
  /** Exercise id → content to type on this layout instead. */
  readonly exercises?: Readonly<Record<string, string>>;
}

export interface Lesson {
  readonly id: string;
  readonly language: Language;
  readonly title: string;
  readonly description: string;
  /** For the learning path, when the description is too long for a card. */
  readonly summary?: string;
  /** The theory in one line, when the description's first sentence isn't it. */
  readonly headline?: string;
  readonly keys: readonly string[];
  readonly exercises: readonly Exercise[];
  readonly requiredWpm: number;
  readonly requiredAccuracy: number;
  /** Texts written for es-dvorak-xkb, replaced per layout where they differ. */
  readonly layoutOverrides?: Partial<
    Record<LayoutVariant, LessonLayoutOverride>
  >;
}
