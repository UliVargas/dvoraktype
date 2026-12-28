import { parseJsonBody } from "../../../shared/json-body";
import type { LayoutVariant } from "../keyboard-types";
import { isLayoutVariant } from "../layout-registry";

export type LayoutRequest =
  { ok: true; variant: LayoutVariant } | { ok: false; error: string };

/** Parses the body of POST /api/layout. */
export function parseLayoutRequest(
  contentType: string | null,
  body: string,
): LayoutRequest {
  const parsed = parseJsonBody(contentType, body);
  if (!parsed.ok) return parsed;

  const variant = (parsed.value as { variant?: unknown } | null)?.variant;
  if (!isLayoutVariant(variant)) {
    return { ok: false, error: "Invalid variant" };
  }
  return { ok: true, variant };
}
