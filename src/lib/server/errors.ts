import { makeAppErrors } from "../shared/server/errors/app-error";

/** Every failure a service or a route can answer with. */
export const appError = makeAppErrors({
  LESSON_LOCKED: { status: 403, message: "Lesson is locked" },
  EXERCISE_NOT_FOUND: { status: 400, message: "Unknown lesson or exercise" },
  RESULT_NOT_SAVED: {
    status: 503,
    message:
      "No se pudo guardar el resultado. Inténtalo de nuevo en unos minutos.",
  },
  FEEDBACK_LIMIT_REACHED: {
    status: 429,
    message: "Has enviado demasiados mensajes. Inténtalo de nuevo más tarde.",
  },
  FEEDBACK_NOT_SAVED: {
    status: 503,
    message: "Hubo un error al enviar tu sugerencia.",
  },
});
