import { subscribe } from "node:diagnostics_channel";
import type { IncomingMessage } from "node:http";
import { join } from "node:path";
import { building, dev } from "$app/env";
import type { ServerInit } from "@sveltejs/kit/hooks";
import {
  closeDb,
  connectionString,
} from "#lib/shared/server/database/index.ts";
import { runMigrations } from "#lib/shared/server/database/migrate.ts";
import {
  dbErrorCode,
  retryWithBackoff,
} from "#lib/shared/server/database/retry.ts";
import { normalizeForwardedOrigin } from "#lib/shared/server/http/forwarded-headers.ts";
import { makeCloseBeforeExit } from "#lib/shared/server/shutdown.ts";

/** Runs before the server listens; if it throws, the process ends. */
export const init: ServerInit = async () => {
  // In development `pnpm db:migrate` applies the migrations
  if (building || dev) return;

  // Never fall back to the local development database in production
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required in production");
  }

  // Transient failures are retried 7 times with 45 s of backoff in total: the
  // database still booting (each connection attempt is bounded at 10 s), a
  // table lock held by live traffic (5 s per attempt), or another instance
  // holding the migration lock (60 s per attempt). See migrate.ts.
  await retryWithBackoff(
    () => runMigrations(connectionString, join(process.cwd(), "drizzle")),
    {
      attempts: 7,
      baseMs: 1000,
      maxMs: 15_000,
      onRetry: (error, attempt, delayMs) =>
        console.warn(
          `Startup migrations failed with a transient database error (${dbErrorCode(error)}), retry ${attempt} in ${delayMs} ms`,
        ),
    },
  );

  // Runs before SvelteKit reads the request; `handle` would be too late
  subscribe("http.server.request.start", (message) => {
    const { request } = message as { request: IncomingMessage };
    normalizeForwardedOrigin(request.headers);
  });

  // adapter-node emits this once the in-flight requests are done. Together with
  // SHUTDOWN_TIMEOUT (Dockerfile) it stays below docker stop's 10 s grace period.
  process.once(
    "sveltekit:shutdown" as "exit",
    makeCloseBeforeExit({
      close: closeDb,
      timeoutMs: 2_000,
      exit: (code) => process.exit(code),
      log: (message) => console.log(message),
    }),
  );
};
