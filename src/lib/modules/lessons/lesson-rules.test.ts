import { describe, expect, it } from "vitest";
import { LAYOUT_VARIANT_IDS } from "../keyboard/layout-registry";
import { lessons } from "./lesson-catalog";
import {
  evaluateExercise,
  getLessonById,
  isLessonUnlocked,
  lessonForLayout,
  lessonStatus,
  lessonTheory,
  meetsLessonGoals,
  resumePoint,
  whereToStart,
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

describe("whereToStart", () => {
  const done = (...ids: string[]) =>
    Object.fromEntries(
      ids.map((id) => [id, { completed: true, inProgress: false }]),
    );

  it("sends a new visitor to the first lesson", () => {
    expect(whereToStart({})).toEqual({ lessonId: "leccion-00", isNew: true });
  });

  it("continues at the first lesson not completed", () => {
    expect(whereToStart(done("leccion-00", "leccion-01"))).toEqual({
      lessonId: "leccion-02",
      isNew: false,
    });
  });

  it("continues the first lesson once it has an attempt", () => {
    expect(
      whereToStart({ "leccion-00": { completed: false, inProgress: true } }),
    ).toEqual({ lessonId: "leccion-00", isNew: false });
  });

  it("has nowhere to continue when every lesson is completed", () => {
    expect(whereToStart(done(...lessons.map((l) => l.id)))).toBeNull();
  });
});

describe("lessonTheory", () => {
  it("heads the theory with its first sentence", () => {
    expect(lessonTheory(getLessonById("leccion-02")!)).toEqual({
      headline: "Añadimos las teclas exteriores de la fila guía: a, o, n, s.",
      body: "Con estas diez teclas ya puedes formar muchas palabras en español.",
    });
  });

  it("uses the lesson's own headline and keeps the whole text", () => {
    const lesson = getLessonById("leccion-00")!;
    expect(lessonTheory(lesson)).toEqual({
      headline: "Tus dedos descansan en la fila guía.",
      body: lesson.description,
    });
  });

  it("gives every lesson a headline and a body on every layout", () => {
    for (const variant of LAYOUT_VARIANT_IDS) {
      for (const lesson of lessons) {
        const { headline, body } = lessonTheory(
          lessonForLayout(lesson, variant),
        );
        expect(headline, lesson.id).toMatch(/\.$/);
        expect(body, lesson.id).not.toBe("");
      }
    }
  });
});
