import { dev } from "$app/env";
import type { LessonProgress } from "#lib/modules/lessons/server/lessons.entity.ts";
import { ensureRequestSessionId } from "#lib/modules/visitors/server/visitors.session.ts";
import { lessonsService } from "#lib/server/composition.ts";
import { withFallback } from "#lib/shared/server/fallback.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async (event) => {
  const sessionId = ensureRequestSessionId(event, !dev);
  return {
    progress: await withFallback(
      () => lessonsService.getProgress(sessionId),
      {} as Record<string, LessonProgress>,
      "Loading lesson progress",
    ),
  };
};
