export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  inProgress: boolean;
  bestWpm: number;
  bestAccuracy: number;
  attempts: number;
}

export interface TypingResult {
  wpm: number;
  accuracy: number;
}

/** Where a visitor stands in one lesson. */
export interface LessonState {
  nextExerciseIndex: number;
  completedExercises: string[];
  isComplete: boolean;
}
