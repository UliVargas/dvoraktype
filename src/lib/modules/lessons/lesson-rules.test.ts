import { describe, expect, it } from "vitest";
import { lessons } from "./lesson-catalog";
import {
  evaluateExercise,
  exerciseBelongsToLesson,
  isLessonUnlocked,
  lessonStatus,
  meetsLessonGoals,
  resumePoint,
} from "./lesson-rules";

const first = lessons[0];
const second = lessons[1];
const lastExercise = second.exercises[second.exercises.length - 1];

describe("evaluateExercise", () => {
  it("passes when wpm and accuracy meet the lesson requirements", () => {
    const result = evaluateExercise(second.id, second.exercises[0].id, {
      wpm: second.requiredWpm,
      accuracy: second.requiredAccuracy,
    });
    expect(result).toEqual({ passed: true, isLastExercise: false });
  });

  it("fails when wpm is below the requirement, whatever the client claims", () => {
    const result = evaluateExercise(second.id, second.exercises[0].id, {
      wpm: second.requiredWpm - 1,
      accuracy: 100,
    });
    expect(result?.passed).toBe(false);
  });

  it("fails when accuracy is below the requirement", () => {
    const result = evaluateExercise(second.id, second.exercises[0].id, {
      wpm: 300,
      accuracy: second.requiredAccuracy - 1,
    });
    expect(result?.passed).toBe(false);
  });

  it("derives isLastExercise from the lesson's exercise order", () => {
    const result = evaluateExercise(second.id, lastExercise.id, {
      wpm: 0,
      accuracy: 0,
    });
    expect(result?.isLastExercise).toBe(true);
  });

  it("returns null for an unknown lesson or an exercise of another lesson", () => {
    expect(
      evaluateExercise("nope", "L1-E1", { wpm: 50, accuracy: 100 }),
    ).toBeNull();
    expect(
      evaluateExercise(second.id, first.exercises[0].id, {
        wpm: 50,
        accuracy: 100,
      }),
    ).toBeNull();
  });
});

describe("exerciseBelongsToLesson", () => {
  it("accepts an exercise of the lesson", () => {
    expect(exerciseBelongsToLesson(second.id, second.exercises[0].id)).toBe(
      true,
    );
  });

  it("rejects unknown lessons and exercises of other lessons", () => {
    expect(exerciseBelongsToLesson("nope", second.exercises[0].id)).toBe(false);
    expect(exerciseBelongsToLesson(second.id, first.exercises[0].id)).toBe(
      false,
    );
  });
});

describe("isLessonUnlocked", () => {
  it("always unlocks the first lesson", () => {
    expect(isLessonUnlocked(first.id, new Set())).toBe(true);
  });

  it("locks a lesson until the previous one is completed", () => {
    expect(isLessonUnlocked(second.id, new Set())).toBe(false);
    expect(isLessonUnlocked(second.id, new Set([first.id]))).toBe(true);
  });

  it("treats unknown lessons as locked", () => {
    expect(isLessonUnlocked("nope", new Set([first.id]))).toBe(false);
  });
});

describe("meetsLessonGoals", () => {
  const { requiredWpm: wpm, requiredAccuracy: accuracy } = second;

  it("needs both the speed and the accuracy of the lesson", () => {
    expect(meetsLessonGoals(second, { wpm, accuracy })).toBe(true);
    expect(meetsLessonGoals(second, { wpm: wpm - 1, accuracy })).toBe(false);
    expect(meetsLessonGoals(second, { wpm, accuracy: accuracy - 1 })).toBe(
      false,
    );
  });
});

describe("lessonStatus", () => {
  const done = { completed: true, inProgress: false };
  const started = { completed: false, inProgress: true };

  it("opens only the first lesson for a new visitor", () => {
    expect(lessonStatus(first.id, {})).toBe("available");
    expect(lessonStatus(second.id, {})).toBe("locked");
  });

  it("shows a started lesson as in progress and a finished one as completed", () => {
    expect(lessonStatus(first.id, { [first.id]: started })).toBe("in-progress");
    expect(lessonStatus(first.id, { [first.id]: done })).toBe("completed");
  });

  it("opens a lesson once the previous one is completed, not just started", () => {
    expect(lessonStatus(second.id, { [first.id]: started })).toBe("locked");
    expect(lessonStatus(second.id, { [first.id]: done })).toBe("available");
  });
});

describe("resumePoint", () => {
  const ids = second.exercises.map((e) => e.id);

  it("starts at the first exercise that hasn't been passed", () => {
    expect(resumePoint(second, new Set())).toEqual({
      nextExerciseIndex: 0,
      isComplete: false,
    });
    expect(resumePoint(second, new Set([ids[0]]))).toEqual({
      nextExerciseIndex: 1,
      isComplete: false,
    });
    expect(resumePoint(second, new Set(ids.slice(1)))).toEqual({
      nextExerciseIndex: 0,
      isComplete: false,
    });
  });

  it("reopens a completed lesson on its last exercise", () => {
    expect(resumePoint(second, new Set(ids))).toEqual({
      nextExerciseIndex: ids.length - 1,
      isComplete: true,
    });
  });
});
