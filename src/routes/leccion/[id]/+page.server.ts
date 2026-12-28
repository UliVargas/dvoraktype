import { dev } from "$app/env";
import { redirect } from "@sveltejs/kit";
import {
  getLessonById,
  lessonNumber,
} from "#lib/modules/lessons/lesson-rules.ts";
import { ensureRequestSessionId } from "#lib/modules/visitors/server/visitors.session.ts";
import { lessonsService } from "#lib/server/composition.ts";
import { withFallback } from "#lib/shared/server/fallback.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async (event) => {
  const lesson = getLessonById(event.params.id);
  if (!lesson) redirect(302, "/");

  const sessionId = ensureRequestSessionId(event, !dev);
  const number = String(lessonNumber(lesson.id)).padStart(2, "0");
  const page = {
    lesson,
    seo: {
      title: `Lección ${number}: ${lesson.title} | DvorakType`,
      description: lesson.description,
    },
  };

  // With the database down nothing can be saved anyway (saving reports it), so
  // the page degrades to an unlocked lesson starting at its first exercise.
  // One fallback for both reads: a hung database is only waited for once.
  const progress = await withFallback(
    async () => {
      // A locked lesson still renders (title, theory, how to unlock it) so the
      // page can be indexed and shared; only practising and saving need the unlock
      if (!(await lessonsService.isUnlocked(sessionId, lesson.id))) {
        return { isLocked: true, firstExercise: 0 };
      }
      const state = await lessonsService.getState(sessionId, lesson.id);
      return { isLocked: false, firstExercise: state.nextExerciseIndex };
    },
    { isLocked: false, firstExercise: 0 },
    "Loading the lesson state",
  );
  return { ...page, ...progress };
};
