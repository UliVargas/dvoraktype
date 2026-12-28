import type { AppError } from "../errors/app-error";

/** The envelope every endpoint of the API answers with. */
export const apiSuccess = (data: unknown = null): Response =>
  Response.json({ success: true, data, timestamp: new Date().toISOString() });

export const apiFailure = (
  { message, code, status, details }: AppError,
  path: string,
): Response =>
  Response.json(
    {
      success: false,
      error: { message, code, details },
      timestamp: new Date().toISOString(),
      path,
    },
    { status },
  );
