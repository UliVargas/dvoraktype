import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { users } from "../../../shared/server/database/schema";
import {
  openTestDatabase,
  testDatabaseUrl,
} from "../../../shared/server/database/test-database";
import type { Database } from "../../../shared/server/database/transaction";
import { makeVisitorsRepository } from "./visitors.repository";

describe.skipIf(!testDatabaseUrl)("visitors repository (Postgres)", () => {
  let db: Database;
  let close: () => Promise<void>;
  beforeAll(async () => ({ db, close } = await openTestDatabase()));
  afterAll(() => close?.());

  it("creates a user once even when loaders run concurrently", async () => {
    const id = crypto.randomUUID();
    const visitors = makeVisitorsRepository(db);
    await Promise.all(Array.from({ length: 5 }, () => visitors.ensure(id)));
    expect(await db.select().from(users).where(eq(users.id, id))).toHaveLength(
      1,
    );
  });
});
