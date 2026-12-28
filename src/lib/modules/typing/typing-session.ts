import { type CharState, type TypingStats } from "./typing-types";

export interface TypingSession {
  targetChars: string[];
  currentIndex: number;
  startTime: number;
  isFinished: boolean;
  correctChars: number;
  errorChars: number;
  totalKeystrokes: number;
  charStates: CharState[];
}

// NFC, so "a" + U+0301 matches "á"
const toChars = (text: string) => Array.from(text.normalize("NFC"));

export function createTypingSession(targetText: string): TypingSession {
  const targetChars = toChars(targetText);
  return {
    targetChars,
    currentIndex: 0,
    startTime: 0,
    isFinished: false,
    correctChars: 0,
    errorChars: 0,
    totalKeystrokes: 0,
    charStates: Array<CharState>(targetChars.length).fill("pending"),
  };
}

// In place, so a reactive store only updates what changed
export function typeText(session: TypingSession, text: string, now: number) {
  for (const typedChar of toChars(text)) {
    if (session.isFinished) return;

    if (session.startTime === 0) session.startTime = now;
    session.totalKeystrokes++;

    const index = session.currentIndex;
    if (typedChar === session.targetChars[index]) {
      session.charStates[index] = "correct";
      session.correctChars++;
      session.currentIndex++;
      if (session.currentIndex >= session.targetChars.length) {
        session.isFinished = true;
      }
    } else {
      // Counts, and the cursor waits for the right one
      session.charStates[index] = "error";
      session.errorChars++;
    }
  }
}

export function computeStats(session: TypingSession, now: number): TypingStats {
  const elapsedTime = session.startTime === 0 ? 0 : now - session.startTime;
  const elapsedMinutes = elapsedTime / 60000;
  return {
    // A word is 5 characters, the usual convention
    wpm:
      elapsedMinutes > 0
        ? Math.max(0, Math.round(session.correctChars / 5 / elapsedMinutes))
        : 0,
    accuracy:
      session.totalKeystrokes > 0
        ? Math.round((session.correctChars / session.totalKeystrokes) * 100)
        : 100,
    correctChars: session.correctChars,
    errorChars: session.errorChars,
    totalChars: session.targetChars.length,
    totalKeystrokes: session.totalKeystrokes,
    elapsedTime,
  };
}
