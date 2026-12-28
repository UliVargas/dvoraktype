import { pingDatabase } from "#lib/server/composition.ts";
import { isHealthy } from "#lib/shared/server/http/health.ts";

/** Liveness and readiness probe for the platform: checks the database too. */
export const GET = async () =>
  (await isHealthy(pingDatabase))
    ? Response.json({ status: "ok" })
    : Response.json({ status: "unavailable" }, { status: 503 });
