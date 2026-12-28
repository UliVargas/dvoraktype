import { exerciseResultSchema } from "#lib/modules/lessons/schemas/exercise-result.schema.ts";
import { sessionApiRoute } from "#lib/server/api.ts";
import { lessonsService } from "#lib/server/composition.ts";
import type { RequestHandler } from "./$types";

export const POST: RequestHandler = sessionApiRoute(
  exerciseResultSchema,
  "RESULT_NOT_SAVED",
  (sessionId, { lessonId, exerciseId, wpm, accuracy }) =>
    lessonsService.saveExerciseResult(sessionId, lessonId, exerciseId, {
      wpm,
      accuracy,
    }),
);
