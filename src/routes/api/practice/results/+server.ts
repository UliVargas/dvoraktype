import { freePracticeResultSchema } from "#lib/modules/practice/schemas/free-practice-result.schema.ts";
import { sessionApiRoute } from "#lib/server/api.ts";
import { practiceService } from "#lib/server/composition.ts";
import type { RequestHandler } from "./$types";

export const POST: RequestHandler = sessionApiRoute(
  freePracticeResultSchema,
  "RESULT_NOT_SAVED",
  (sessionId, result) => practiceService.saveResult(sessionId, "es", result),
);
