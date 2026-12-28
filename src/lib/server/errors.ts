import { makeAppErrors } from "../shared/server/errors/app-error";

export const appError = makeAppErrors({
  SESSION_REQUIRED: {
    status: 401,
    message: "Tu sesión no está activa. Recarga la página.",
  },
  INVALID_REQUEST: { status: 400, message: "Los datos no son válidos." },
  LAYOUT_NOT_SAVED: {
    status: 503,
    message: "No se pudo guardar la distribución de teclado.",
  },
  LESSON_LOCKED: { status: 403, message: "Esta lección está bloqueada." },
  EXERCISE_NOT_FOUND: { status: 400, message: "Este ejercicio no existe." },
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
    message:
      "No pudimos guardar tu mensaje. Inténtalo de nuevo en unos minutos.",
  },
});

export type ErrorCode = Parameters<typeof appError>[0];
