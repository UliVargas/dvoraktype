import { join } from "node:path";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { runMigrations } from "./migrate";
import * as schema from "./schema";

// Tests against a real database need a disposable Postgres, e.g.
//   docker run --rm -d -p 127.0.0.1:55432:5432 -e POSTGRES_PASSWORD=pw postgres:16-alpine
//   TEST_DATABASE_URL=postgres://postgres:pw@127.0.0.1:55432/postgres pnpm test
export const testDatabaseUrl = process.env.TEST_DATABASE_URL;

/** The migrated test database, with its own pool. Close it when done. */
export async function openTestDatabase() {
  await runMigrations(testDatabaseUrl!, join(process.cwd(), "drizzle"));
  const client = postgres(testDatabaseUrl!, { max: 10 });
  return { db: drizzle(client, { schema }), close: () => client.end() };
}
