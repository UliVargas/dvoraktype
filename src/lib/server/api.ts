import type { z } from "zod";
import { getSessionId } from "../modules/visitors/server/visitors.session";
import { toAppError } from "../shared/server/errors/app-error";
import { apiFailure, apiSuccess } from "../shared/server/http/api-response";
import { parseJsonBody } from "../shared/server/http/json-body";
import { appError, type ErrorCode } from "./errors";

interface ApiEvent {
  cookies: Parameters<typeof getSessionId>[0];
  request: Request;
  url: URL;
}

/**
 * An endpoint that takes JSON from a visitor who already has a session. All of
 * its errors are answered here; the ones that aren't in the catalogue are
 * logged and answered as `unexpected`.
 */
export function sessionApiRoute<Input>(
  schema: z.ZodType<Input>,
  unexpected: ErrorCode,
  handle: (sessionId: string, input: Input) => Promise<void>,
  log?: (message: string, error: unknown) => void,
) {
  return async ({ cookies, request, url }: ApiEvent): Promise<Response> => {
    const sessionId = getSessionId(cookies);
    if (!sessionId)
      return apiFailure(appError("SESSION_REQUIRED"), url.pathname);

    // Outside the try: SvelteKit answers a body over its size limit itself
    const text = await request.text();
    try {
      const body = parseJsonBody(request.headers.get("content-type"), text);
      if (!body.ok) throw appError("INVALID_REQUEST", body.error);
      const input = schema.safeParse(body.value);
      if (!input.success)
        throw appError(
          "INVALID_REQUEST",
          input.error.issues.map(({ path, message }) => ({
            field: path.join("."),
            message,
          })),
        );
      await handle(sessionId, input.data);
      return apiSuccess();
    } catch (error) {
      return apiFailure(
        toAppError(error, appError(unexpected), log),
        url.pathname,
      );
    }
  };
}
