import type { LayoutVariant } from "../keyboard-types";
import { isLayoutVariant } from "../layout-registry";

export type LayoutRequest =
  { ok: true; variant: LayoutVariant } | { ok: false; error: string };

/**
 * Parses the body of POST /api/layout. Only JSON is accepted: browsers can't
 * send it cross-site without a CORS preflight, which this API never grants.
 */
export function parseLayoutRequest(
  contentType: string | null,
  body: string,
): LayoutRequest {
  if (contentType?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return { ok: false, error: "Expected application/json" };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    return { ok: false, error: "Malformed JSON" };
  }

  const variant = (parsed as { variant?: unknown } | null)?.variant;
  if (!isLayoutVariant(variant)) {
    return { ok: false, error: "Invalid variant" };
  }
  return { ok: true, variant };
}
