import { pingDatabase } from "#lib/server/composition.ts";
import { isHealthy } from "#lib/shared/server/http/health.ts";

export const GET = async () =>
  (await isHealthy(pingDatabase))
    ? Response.json({ status: "ok" })
    : Response.json({ status: "unavailable" }, { status: 503 });
