import type { TransactionContext } from "../../../shared/server/database/transaction.ports";
import type {
  LessonProgress,
  LessonState,
  TypingResult,
} from "./lessons.entity";

export interface LessonsRepository {
  listProgress(visitorId: string): Promise<LessonProgress[]>;
  /** Most recent first. */
  listPassedExerciseIds(
    visitorId: string,
    lessonId: string,
    ctx?: TransactionContext,
  ): Promise<string[]>;
  /**
   * Counts an attempt and keeps the best scores. Inside a transaction it also
   * locks the visitor's progress in this lesson until the transaction ends.
   */
  recordAttempt(
    visitorId: string,
    lessonId: string,
    result: TypingResult,
    ctx?: TransactionContext,
  ): Promise<void>;
  /** Stores the latest result. A passed exercise stays passed. */
  saveExercise(
    visitorId: string,
    exercise: TypingResult & {
      lessonId: string;
      exerciseId: string;
      passed: boolean;
    },
    ctx?: TransactionContext,
  ): Promise<void>;
  markCompleted(
    visitorId: string,
    lessonId: string,
    ctx?: TransactionContext,
  ): Promise<void>;
}

export interface LessonsService {
  /** Progress by lesson id. Lessons never tried are missing. */
  getProgress(visitorId: string): Promise<Record<string, LessonProgress>>;
  isUnlocked(visitorId: string, lessonId: string): Promise<boolean>;
  getState(visitorId: string, lessonId: string): Promise<LessonState>;
  /** Throws LESSON_LOCKED or EXERCISE_NOT_FOUND, and then saves nothing. */
  saveExerciseResult(
    visitorId: string,
    lessonId: string,
    exerciseId: string,
    result: TypingResult,
  ): Promise<void>;
}
