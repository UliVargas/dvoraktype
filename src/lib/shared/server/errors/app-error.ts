export interface AppErrorDefinition {
  message: string;
  status: number;
}

/** An expected failure from the error catalogue. Its message is safe to show. */
export interface AppError extends Error {
  name: "AppError";
  code: string;
  status: number;
}

/** Turns a catalogue of definitions into a typed `appError(code)`. */
export function makeAppErrors<Code extends string>(
  catalogue: Record<Code, AppErrorDefinition>,
) {
  return (code: Code): AppError =>
    Object.assign(new Error(catalogue[code].message), {
      name: "AppError" as const,
      code,
      status: catalogue[code].status,
    });
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof Error && error.name === "AppError";
}

/**
 * The response for anything a service threw. An unexpected error is logged and
 * answered with `unexpected`, so its details never reach the visitor.
 */
export function toFailure(
  error: unknown,
  unexpected: AppError,
  log: (message: string, error: unknown) => void = console.error,
): { status: number; message: string } {
  if (!isAppError(error)) log(`Unexpected error (${unexpected.code})`, error);
  const { status, message } = isAppError(error) ? error : unexpected;
  return { status, message };
}
