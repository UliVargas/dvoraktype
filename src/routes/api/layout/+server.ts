import { parseLayoutRequest } from "#lib/modules/keyboard/schemas/layout.schema.ts";
import { getSessionId } from "#lib/modules/visitors/server/visitors.session.ts";
import { keyboardService } from "#lib/server/composition.ts";
import type { RequestHandler } from "./$types";

export const POST: RequestHandler = async ({ cookies, request }) => {
  const sessionId = getSessionId(cookies);
  if (!sessionId)
    return Response.json({ error: "No session" }, { status: 401 });

  const parsed = parseLayoutRequest(
    request.headers.get("content-type"),
    await request.text(),
  );
  if (!parsed.ok)
    return Response.json({ error: parsed.error }, { status: 400 });

  await keyboardService.setLayout(sessionId, parsed.variant);
  return Response.json({ success: true });
};
