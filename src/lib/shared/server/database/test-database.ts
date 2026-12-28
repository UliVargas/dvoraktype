import { join } from "node:path";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { runMigrations } from "./migrate";
import * as schema from "./schema";

// A disposable Postgres: see the README
export const testDatabaseUrl = process.env.TEST_DATABASE_URL;

export async function openTestDatabase() {
  await runMigrations(testDatabaseUrl!, join(process.cwd(), "drizzle"));
  const client = postgres(testDatabaseUrl!, { max: 10 });
  return { db: drizzle(client, { schema }), close: () => client.end() };
}
