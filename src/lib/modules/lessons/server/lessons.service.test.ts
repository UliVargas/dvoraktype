import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  openTestDatabase,
  testDatabaseUrl,
} from "../../../shared/server/database/test-database";
import { makeTransactionRunner } from "../../../shared/server/database/transaction";
import { makeVisitorsRepository } from "../../visitors/server/visitors.repository";
import { lessons } from "../lesson-catalog";
import type { LessonsService } from "./lessons.ports";
import { makeLessonsRepository } from "./lessons.repository";
import { makeLessonsService } from "./lessons.service";

// With the real repositories: what matters here is what ends up stored
describe.skipIf(!testDatabaseUrl)("lessons service (Postgres)", () => {
  let dependencies: Parameters<typeof makeLessonsService>[0];
  let service: LessonsService;
  let close: () => Promise<void>;

  beforeAll(async () => {
    const database = await openTestDatabase();
    close = database.close;
    dependencies = {
      lessons: makeLessonsRepository(database.db),
      visitors: makeVisitorsRepository(database.db),
      transactions: makeTransactionRunner(database.db),
    };
    service = makeLessonsService(dependencies);
  });
  afterAll(() => close?.());

  const lesson = lessons[1];
  const failing = { wpm: 0, accuracy: 0 };
  const passing = {
    wpm: lesson.requiredWpm,
    accuracy: lesson.requiredAccuracy,
  };
  const newSession = () => crypto.randomUUID();
  // The lesson under test opens once the first one is completed
  const newUnlockedSession = async () => {
    const id = newSession();
    for (const exercise of lessons[0].exercises) {
      await service.saveExerciseResult(id, lessons[0].id, exercise.id, {
        wpm: lessons[0].requiredWpm,
        accuracy: lessons[0].requiredAccuracy,
      });
    }
    return id;
  };

  it("does not complete a lesson when the last exercise is submitted with failing stats", async () => {
    const id = await newUnlockedSession();
    const last = lesson.exercises[lesson.exercises.length - 1];

    await service.saveExerciseResult(id, lesson.id, last.id, failing);

    const progress = await service.getProgress(id);
    expect(progress[lesson.id].completed).toBe(false);
    expect(progress[lesson.id].attempts).toBe(1);
  });

  it("completes a lesson when every exercise is passed in order", async () => {
    const id = await newUnlockedSession();
    for (const exercise of lesson.exercises) {
      await service.saveExerciseResult(id, lesson.id, exercise.id, passing);
    }

    const progress = await service.getProgress(id);
    expect(progress[lesson.id].completed).toBe(true);
    expect(progress[lesson.id].attempts).toBe(lesson.exercises.length);
  });

  it("does not complete a lesson when only the last exercise is passed", async () => {
    const id = await newUnlockedSession();
    const last = lesson.exercises[lesson.exercises.length - 1];

    await service.saveExerciseResult(id, lesson.id, last.id, passing);

    const progress = await service.getProgress(id);
    expect(progress[lesson.id].completed).toBe(false);
  });

  it("keeps an exercise passed when it is retried with failing stats", async () => {
    const id = await newUnlockedSession();
    const [firstExercise] = lesson.exercises;

    await service.saveExerciseResult(id, lesson.id, firstExercise.id, passing);
    await service.saveExerciseResult(id, lesson.id, firstExercise.id, failing);

    const state = await service.getState(id, lesson.id);
    expect(state.completedExercises).toContain(firstExercise.id);
    expect(state.nextExerciseIndex).toBe(1);
  });

  it("keeps the lesson completed when an exercise is retried after completion", async () => {
    const id = await newUnlockedSession();
    for (const exercise of lesson.exercises) {
      await service.saveExerciseResult(id, lesson.id, exercise.id, passing);
    }
    await service.saveExerciseResult(
      id,
      lesson.id,
      lesson.exercises[0].id,
      failing,
    );

    const progress = await service.getProgress(id);
    expect(progress[lesson.id].completed).toBe(true);
  });

  it("counts every attempt and keeps the best scores under concurrent saves", async () => {
    const id = await newUnlockedSession();
    const scores = Array.from({ length: 10 }, (_, i) => ({
      wpm: 10 + i,
      accuracy: 90 - i,
    }));

    await Promise.all(
      scores.map((stats) =>
        service.saveExerciseResult(
          id,
          lesson.id,
          lesson.exercises[0].id,
          stats,
        ),
      ),
    );

    const progress = await service.getProgress(id);
    expect(progress[lesson.id].attempts).toBe(10);
    expect(progress[lesson.id].bestWpm).toBe(19);
    expect(progress[lesson.id].bestAccuracy).toBe(90);
  });

  it.each([
    ["a locked lesson", lesson.id, lesson.exercises[0].id, "LESSON_LOCKED"],
    ["an unknown lesson", "nope", "L1-E1", "LESSON_LOCKED"],
    [
      "another lesson's exercise",
      lessons[0].id,
      lesson.exercises[0].id,
      "EXERCISE_NOT_FOUND",
    ],
  ])(
    "rejects %s without writing progress",
    async (_what, lessonId, exerciseId, code) => {
      const id = newSession();
      await expect(
        service.saveExerciseResult(id, lessonId, exerciseId, passing),
      ).rejects.toMatchObject({ code });
      expect(await service.getProgress(id)).toEqual({});
    },
  );

  it("completes a lesson whose exercises are saved at the same time", async () => {
    for (let round = 0; round < 10; round++) {
      const id = await newUnlockedSession();
      await Promise.all(
        lesson.exercises.map((exercise) =>
          service.saveExerciseResult(id, lesson.id, exercise.id, passing),
        ),
      );
      const progress = await service.getProgress(id);
      expect(progress[lesson.id].completed).toBe(true);
      expect(progress[lesson.id].attempts).toBe(lesson.exercises.length);
    }
  });

  it("saves nothing when any of the writes fails", async () => {
    const id = await newUnlockedSession();
    const before = await service.getProgress(id);
    const failingService = makeLessonsService({
      ...dependencies,
      lessons: {
        ...dependencies.lessons,
        listPassedExerciseIds: async () => {
          throw new Error("connection lost");
        },
      },
    });

    await expect(
      failingService.saveExerciseResult(
        id,
        lesson.id,
        lesson.exercises[0].id,
        passing,
      ),
    ).rejects.toThrow("connection lost");

    expect(await service.getProgress(id)).toEqual(before);
    expect((await service.getState(id, lesson.id)).completedExercises).toEqual(
      [],
    );
  });

  it("reports an explicit lesson state: next exercise, or complete", async () => {
    const id = await newUnlockedSession();
    expect(await service.getState(id, lesson.id)).toEqual({
      nextExerciseIndex: 0,
      completedExercises: [],
      isComplete: false,
    });

    await service.saveExerciseResult(
      id,
      lesson.id,
      lesson.exercises[0].id,
      passing,
    );
    const partial = await service.getState(id, lesson.id);
    expect(partial.nextExerciseIndex).toBe(1);
    expect(partial.isComplete).toBe(false);

    for (const exercise of lesson.exercises.slice(1)) {
      await service.saveExerciseResult(id, lesson.id, exercise.id, passing);
    }
    const done = await service.getState(id, lesson.id);
    expect(done.isComplete).toBe(true);
    // A completed lesson reopens on its last exercise, as before
    expect(done.nextExerciseIndex).toBe(lesson.exercises.length - 1);
    expect([...done.completedExercises].sort()).toEqual(
      lesson.exercises.map((e) => e.id).sort(),
    );
  });

  it("reports whether a lesson is unlocked for the session", async () => {
    const id = newSession();
    expect(await service.isUnlocked(id, lessons[0].id)).toBe(true);
    expect(await service.isUnlocked(id, lesson.id)).toBe(false);

    for (const exercise of lessons[0].exercises) {
      await service.saveExerciseResult(id, lessons[0].id, exercise.id, {
        wpm: lessons[0].requiredWpm,
        accuracy: lessons[0].requiredAccuracy,
      });
    }
    expect(await service.isUnlocked(id, lesson.id)).toBe(true);
  });
});
