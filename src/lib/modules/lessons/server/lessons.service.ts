import { appError } from "../../../server/errors";
import type { TransactionRunner } from "../../../shared/server/database/transaction.ports";
import type { VisitorsRepository } from "../../visitors/server/visitors.ports";
import {
  evaluateExercise,
  getLessonById,
  isLessonUnlocked,
  resumePoint,
} from "../lesson-rules";
import type { LessonsRepository, LessonsService } from "./lessons.ports";

interface Dependencies {
  lessons: LessonsRepository;
  visitors: VisitorsRepository;
  transactions: TransactionRunner;
}

export function makeLessonsService({
  lessons,
  visitors,
  transactions,
}: Dependencies): LessonsService {
  async function isUnlocked(visitorId: string, lessonId: string) {
    const progress = await lessons.listProgress(visitorId);
    const completed = progress.filter((p) => p.completed);
    return isLessonUnlocked(
      lessonId,
      new Set(completed.map((p) => p.lessonId)),
    );
  }

  return {
    isUnlocked,

    async getProgress(visitorId) {
      await visitors.ensure(visitorId);
      const progress = await lessons.listProgress(visitorId);
      return Object.fromEntries(progress.map((p) => [p.lessonId, p]));
    },

    async getState(visitorId, lessonId) {
      await visitors.ensure(visitorId);
      const lesson = getLessonById(lessonId);
      if (!lesson)
        return {
          nextExerciseIndex: 0,
          completedExercises: [],
          isComplete: false,
        };
      const passed = await lessons.listPassedExerciseIds(visitorId, lessonId);
      return {
        ...resumePoint(lesson, new Set(passed)),
        completedExercises: passed,
      };
    },

    // Whether the exercise passes and the lesson is complete is decided here
    // from the lesson's goals, never taken from the client.
    async saveExerciseResult(
      visitorId,
      lessonId,
      exerciseId,
      { wpm, accuracy },
    ) {
      if (!(await isUnlocked(visitorId, lessonId)))
        throw appError("LESSON_LOCKED");
      const lesson = getLessonById(lessonId);
      const evaluation = evaluateExercise(lessonId, exerciseId, {
        wpm,
        accuracy,
      });
      if (!lesson || !evaluation) throw appError("EXERCISE_NOT_FOUND");

      await transactions.run(async (ctx) => {
        await visitors.ensure(visitorId, ctx);
        // First, because it locks the lesson: two exercises saved at once
        // would otherwise not see each other and never complete it.
        await lessons.recordAttempt(
          visitorId,
          lessonId,
          { wpm, accuracy },
          ctx,
        );
        await lessons.saveExercise(
          visitorId,
          { lessonId, exerciseId, passed: evaluation.passed, wpm, accuracy },
          ctx,
        );
        const passed = await lessons.listPassedExerciseIds(
          visitorId,
          lessonId,
          ctx,
        );
        if (resumePoint(lesson, new Set(passed)).isComplete)
          await lessons.markCompleted(visitorId, lessonId, ctx);
      });
    },
  };
}
