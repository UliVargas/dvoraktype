import { json } from "@sveltejs/kit";
import { pingDatabase } from "#lib/server/composition.ts";
import { isHealthy } from "#lib/shared/server/http/health.ts";

/** Liveness and readiness probe for the platform: checks the database too. */
export const GET = async () =>
  (await isHealthy(pingDatabase))
    ? json({ status: "ok" })
    : json({ status: "unavailable" }, { status: 503 });
