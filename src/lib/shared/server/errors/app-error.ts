export interface AppErrorDefinition {
  message: string;
  status: number;
}

/** An expected failure from the error catalogue. Its message is safe to show. */
export interface AppError extends Error {
  name: "AppError";
  code: string;
  status: number;
  details?: unknown;
}

/** Turns a catalogue of definitions into a typed `appError(code)`. */
export function makeAppErrors<Code extends string>(
  catalogue: Record<Code, AppErrorDefinition>,
) {
  return (code: Code, details?: unknown): AppError =>
    Object.assign(new Error(catalogue[code].message), {
      name: "AppError" as const,
      code,
      status: catalogue[code].status,
      details,
    });
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof Error && error.name === "AppError";
}

type Log = (message: string, error: unknown) => void;

/**
 * What to answer for anything a service threw. An unexpected error is logged
 * and replaced with `unexpected`, so its details never reach the visitor.
 */
export function toAppError(
  error: unknown,
  unexpected: AppError,
  log: Log = console.error,
): AppError {
  if (isAppError(error)) return error;
  log(`Unexpected error (${unexpected.code})`, error);
  return unexpected;
}

/** The same, for a form action. */
export function toFailure(
  error: unknown,
  unexpected: AppError,
  log?: Log,
): { status: number; message: string } {
  const { status, message } = toAppError(error, unexpected, log);
  return { status, message };
}
