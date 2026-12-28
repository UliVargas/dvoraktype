import { layoutSchema } from "#lib/modules/keyboard/schemas/layout.schema.ts";
import { sessionApiRoute } from "#lib/server/api.ts";
import { keyboardService } from "#lib/server/composition.ts";
import type { RequestHandler } from "./$types";

export const POST: RequestHandler = sessionApiRoute(
  layoutSchema,
  "LAYOUT_NOT_SAVED",
  (sessionId, { variant }) => keyboardService.setLayout(sessionId, variant),
);
