export interface TypingStats {
  wpm: number;
  accuracy: number;
  correctChars: number;
  errorChars: number;
  totalChars: number;
  totalKeystrokes: number;
  elapsedTime: number;
}

export type CharState = "pending" | "correct" | "error";
