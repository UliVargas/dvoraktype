import { and, desc, eq, sql } from "drizzle-orm";
import {
  exerciseProgress,
  lessonProgress,
} from "../../../shared/server/database/schema";
import {
  executorOf,
  type Database,
} from "../../../shared/server/database/transaction";
import type { LessonsRepository } from "./lessons.ports";

export function makeLessonsRepository(db: Database): LessonsRepository {
  return {
    async listProgress(visitorId) {
      const rows = await db
        .select()
        .from(lessonProgress)
        .where(eq(lessonProgress.userId, visitorId));
      return rows.map((row) => ({
        lessonId: row.lessonId,
        completed: row.completed,
        inProgress: !row.completed && row.attempts > 0,
        bestWpm: row.bestWpm,
        bestAccuracy: row.bestAccuracy,
        attempts: row.attempts,
      }));
    },

    async listPassedExerciseIds(visitorId, lessonId, ctx) {
      const rows = await executorOf(db, ctx)
        .select({ id: exerciseProgress.exerciseId })
        .from(exerciseProgress)
        .where(
          and(
            eq(exerciseProgress.userId, visitorId),
            eq(exerciseProgress.lessonId, lessonId),
            eq(exerciseProgress.passed, true),
          ),
        )
        .orderBy(desc(exerciseProgress.updatedAt));
      return rows.map((row) => row.id);
    },

    // Each write is a single upsert, so concurrent saves can't lose updates
    async recordAttempt(visitorId, lessonId, { wpm, accuracy }, ctx) {
      await executorOf(db, ctx)
        .insert(lessonProgress)
        .values({
          userId: visitorId,
          lessonId,
          bestWpm: wpm,
          bestAccuracy: accuracy,
          attempts: 1,
        })
        .onConflictDoUpdate({
          target: [lessonProgress.userId, lessonProgress.lessonId],
          set: {
            bestWpm: sql`GREATEST(${lessonProgress.bestWpm}, excluded.best_wpm)`,
            bestAccuracy: sql`GREATEST(${lessonProgress.bestAccuracy}, excluded.best_accuracy)`,
            attempts: sql`${lessonProgress.attempts} + 1`,
            updatedAt: new Date(),
          },
        });
    },

    async saveExercise(
      visitorId,
      { lessonId, exerciseId, passed, wpm, accuracy },
      ctx,
    ) {
      await executorOf(db, ctx)
        .insert(exerciseProgress)
        .values({
          userId: visitorId,
          lessonId,
          exerciseId,
          passed,
          wpm,
          accuracy,
        })
        .onConflictDoUpdate({
          target: [
            exerciseProgress.userId,
            exerciseProgress.lessonId,
            exerciseProgress.exerciseId,
          ],
          set: {
            passed: sql`${exerciseProgress.passed} OR excluded.passed`,
            wpm,
            accuracy,
            updatedAt: new Date(),
          },
        });
    },

    async markCompleted(visitorId, lessonId, ctx) {
      await executorOf(db, ctx)
        .update(lessonProgress)
        .set({ completed: true })
        .where(
          and(
            eq(lessonProgress.userId, visitorId),
            eq(lessonProgress.lessonId, lessonId),
          ),
        );
    },
  };
}
