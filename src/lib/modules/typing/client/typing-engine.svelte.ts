import { computeStats, createTypingSession, typeText } from "../typing-session";
import type { TypingStats } from "../typing-types";

/** One text being typed, from the first keystroke to the last. */
export class TypingEngine {
  session = $state(createTypingSession(""));
  /** Null until the first keystroke. */
  stats: TypingStats | null = $state.raw(null);
  #onComplete: (stats: TypingStats) => void;

  constructor(text: string, onComplete: (stats: TypingStats) => void) {
    this.session = createTypingSession(text);
    this.#onComplete = onComplete;
  }

  /** The character to type now; empty once the text is finished. */
  get nextChar(): string {
    return this.session.targetChars[this.session.currentIndex] ?? "";
  }

  type(text: string) {
    // Keystrokes after completion must not move the stats already reported
    if (this.session.isFinished) return;
    const now = Date.now();
    typeText(this.session, text, now);
    this.stats = computeStats(this.session, now);
    if (this.session.isFinished) this.#onComplete(this.stats);
  }
}
