import { exerciseResultSchema } from "#lib/modules/lessons/schemas/exercise-result.schema.ts";
import { getSessionId } from "#lib/modules/visitors/server/visitors.session.ts";
import { lessonsService } from "#lib/server/composition.ts";
import { appError } from "#lib/server/errors.ts";
import { parseJsonBody } from "#lib/shared/json-body.ts";
import { toFailure } from "#lib/shared/server/errors/app-error.ts";
import type { RequestHandler } from "./$types";

export const POST: RequestHandler = async ({ cookies, request }) => {
  const sessionId = getSessionId(cookies);
  if (!sessionId)
    return Response.json({ error: "No session" }, { status: 401 });

  const body = parseJsonBody(
    request.headers.get("content-type"),
    await request.text(),
  );
  if (!body.ok) return Response.json({ error: body.error }, { status: 400 });
  const result = exerciseResultSchema.safeParse(body.value);
  if (!result.success)
    return Response.json({ error: "Invalid result" }, { status: 400 });

  const { lessonId, exerciseId, wpm, accuracy } = result.data;
  try {
    await lessonsService.saveExerciseResult(sessionId, lessonId, exerciseId, {
      wpm,
      accuracy,
    });
    return Response.json({ success: true });
  } catch (error) {
    const { status, message } = toFailure(error, appError("RESULT_NOT_SAVED"));
    return Response.json({ error: message }, { status });
  }
};
