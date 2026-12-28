import type { LayoutVariant } from "../keyboard/keyboard-types";
import { lessons } from "./lesson-catalog";
import type { Lesson } from "./lesson-types";

// ─── Contents ───

export function getLessonById(lessonId: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.id === lessonId);
}

export function lessonForLayout(
  lesson: Lesson,
  variant: LayoutVariant,
): Lesson {
  const override = lesson.layoutOverrides?.[variant];
  if (!override) return lesson;
  return {
    ...lesson,
    description: override.description ?? lesson.description,
    keys: override.keys ?? lesson.keys,
    exercises: lesson.exercises.map((exercise) => ({
      ...exercise,
      content: override.exercises?.[exercise.id] ?? exercise.content,
    })),
  };
}

export function lessonTheory(lesson: Lesson): {
  headline: string;
  body: string;
} {
  if (lesson.headline) {
    return { headline: lesson.headline, body: lesson.description };
  }
  const end = lesson.description.indexOf(". ") + 1;
  return {
    headline: lesson.description.slice(0, end),
    body: lesson.description.slice(end + 1),
  };
}

export function taughtKeys(lessonId: string, variant: LayoutVariant): string[] {
  const allKeys: string[] = [];
  for (const lesson of lessons) {
    allKeys.push(...lessonForLayout(lesson, variant).keys);
    if (lesson.id === lessonId) break;
  }
  return [...new Set(allKeys)];
}

// ─── Goals and progress ───

// The client only reports what was typed: the server decides with these rules.

export function meetsLessonGoals(
  lesson: Lesson,
  stats: { wpm: number; accuracy: number },
): boolean {
  return (
    stats.wpm >= lesson.requiredWpm && stats.accuracy >= lesson.requiredAccuracy
  );
}

export interface ExerciseEvaluation {
  passed: boolean;
  isLastExercise: boolean;
}

// Null when the exercise isn't one of the lesson's
export function evaluateExercise(
  lessonId: string,
  exerciseId: string,
  stats: { wpm: number; accuracy: number },
): ExerciseEvaluation | null {
  const lesson = getLessonById(lessonId);
  if (!lesson) return null;

  const index = lesson.exercises.findIndex((e) => e.id === exerciseId);
  if (index === -1) return null;

  return {
    passed: meetsLessonGoals(lesson, stats),
    isLastExercise: index === lesson.exercises.length - 1,
  };
}

// The first lesson is always open
export function isLessonUnlocked(
  lessonId: string,
  completedLessonIds: ReadonlySet<string>,
): boolean {
  const index = lessons.findIndex((l) => l.id === lessonId);
  if (index === -1) return false;
  if (index === 0) return true;
  return completedLessonIds.has(lessons[index - 1].id);
}

export type LessonStatus = "locked" | "available" | "in-progress" | "completed";

export function lessonStatus(
  lessonId: string,
  progress: Readonly<
    Record<string, { completed: boolean; inProgress: boolean } | undefined>
  >,
): LessonStatus {
  const own = progress[lessonId];
  if (own?.completed) return "completed";
  if (own?.inProgress) return "in-progress";
  const completed = lessons.filter((l) => progress[l.id]?.completed);
  return isLessonUnlocked(lessonId, new Set(completed.map((l) => l.id)))
    ? "available"
    : "locked";
}

// Null when all of them are completed
export function whereToStart(
  progress: Parameters<typeof lessonStatus>[1],
): { lessonId: string; isNew: boolean } | null {
  const next = lessons.find((lesson) => !progress[lesson.id]?.completed);
  if (!next) return null;
  return {
    lessonId: next.id,
    isNew: next === lessons[0] && !progress[next.id]?.inProgress,
  };
}

export function lessonNumber(lessonId: string): number {
  return Number(lessonId.replace("leccion-", ""));
}

// The last exercise when all of them are passed
export function resumePoint(
  lesson: Lesson,
  passedExerciseIds: ReadonlySet<string>,
): { nextExerciseIndex: number; isComplete: boolean } {
  const firstPending = lesson.exercises.findIndex(
    (e) => !passedExerciseIds.has(e.id),
  );
  return firstPending === -1
    ? { nextExerciseIndex: lesson.exercises.length - 1, isComplete: true }
    : { nextExerciseIndex: firstPending, isComplete: false };
}
