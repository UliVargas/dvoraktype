import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// Only for development: production doesn't start without DATABASE_URL. The check is
// in hooks.server.ts because the build imports this module too.
export const connectionString =
  process.env.DATABASE_URL ||
  "postgres://admin:password@localhost:5432/dvorak_db";

const queryClient = postgres(connectionString, {
  max: 10, // connections in the pool
  idle_timeout: 20, // seconds before an idle connection is closed
  max_lifetime: 60 * 30, // seconds before a connection is recycled
});
export const db = drizzle(queryClient, { schema });

export const pingDb = () => queryClient`select 1`;

export const closeDb = () => queryClient.end();
