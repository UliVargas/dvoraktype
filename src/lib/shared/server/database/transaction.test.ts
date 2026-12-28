import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { users } from "./schema";
import { openTestDatabase, testDatabaseUrl } from "./test-database";
import {
  executorOf,
  makeTransactionRunner,
  type Database,
} from "./transaction";

// Locally these suites are skipped without a database; in CI that would hide them
it.runIf(process.env.CI === "true" && !testDatabaseUrl)(
  "requires TEST_DATABASE_URL in CI",
  () => {
    throw new Error(
      "TEST_DATABASE_URL must be set in CI so the database tests run",
    );
  },
);

describe.skipIf(!testDatabaseUrl)("transaction runner (Postgres)", () => {
  let db: Database;
  let close: () => Promise<void>;
  beforeAll(async () => ({ db, close } = await openTestDatabase()));
  afterAll(() => close?.());

  const exists = async (id: string) =>
    (await db.select().from(users).where(eq(users.id, id))).length === 1;

  it("commits the work and returns its result", async () => {
    const id = crypto.randomUUID();
    const result = await makeTransactionRunner(db).run(async (ctx) => {
      await executorOf(db, ctx).insert(users).values({ id });
      expect(await exists(id)).toBe(false); // not visible outside yet
      return "done";
    });
    expect(result).toBe("done");
    expect(await exists(id)).toBe(true);
  });

  it("rolls everything back when the work fails", async () => {
    const id = crypto.randomUUID();
    const work = makeTransactionRunner(db).run(async (ctx) => {
      await executorOf(db, ctx).insert(users).values({ id });
      throw new Error("boom");
    });
    await expect(work).rejects.toThrow("boom");
    expect(await exists(id)).toBe(false);
  });
});
