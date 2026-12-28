import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { feedbacks, users } from "../../../shared/server/database/schema";
import {
  openTestDatabase,
  testDatabaseUrl,
} from "../../../shared/server/database/test-database";
import type { Database } from "../../../shared/server/database/transaction";
import { makeFeedbackRepository } from "./feedback.repository";

describe.skipIf(!testDatabaseUrl)("feedback repository (Postgres)", () => {
  let db: Database;
  let close: () => Promise<void>;
  beforeAll(async () => ({ db, close } = await openTestDatabase()));
  afterAll(() => close?.());

  it("stores the message with its visitor", async () => {
    const id = crypto.randomUUID();
    await db.insert(users).values({ id });
    await makeFeedbackRepository(db).create(id, {
      type: "bug",
      message: "Hola",
    });
    expect(
      await db.select().from(feedbacks).where(eq(feedbacks.userId, id)),
    ).toMatchObject([{ type: "bug", message: "Hola" }]);
  });
});
