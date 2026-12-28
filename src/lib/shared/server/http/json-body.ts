export type JsonBody =
  { ok: true; value: unknown } | { ok: false; error: string };

/**
 * Parses a request body that must be JSON. Browsers can't send that content
 * type cross-site without a CORS preflight, which this site never grants.
 */
export function parseJsonBody(
  contentType: string | null,
  body: string,
): JsonBody {
  if (contentType?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return { ok: false, error: "Expected application/json" };
  }
  try {
    return { ok: true, value: JSON.parse(body) };
  } catch {
    return { ok: false, error: "Malformed JSON" };
  }
}
