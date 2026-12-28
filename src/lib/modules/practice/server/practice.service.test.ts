import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { freePracticeStats } from "../../../shared/server/database/schema";
import {
  openTestDatabase,
  testDatabaseUrl,
} from "../../../shared/server/database/test-database";
import type { Database } from "../../../shared/server/database/transaction";
import { makeVisitorsRepository } from "../../visitors/server/visitors.repository";
import { makePracticeRepository } from "./practice.repository";
import { makePracticeService } from "./practice.service";

describe.skipIf(!testDatabaseUrl)("practice service (Postgres)", () => {
  let db: Database;
  let close: () => Promise<void>;
  beforeAll(async () => ({ db, close } = await openTestDatabase()));
  afterAll(() => close?.());

  it("saves every result of a new visitor, with the time in seconds", async () => {
    const id = crypto.randomUUID();
    const service = makePracticeService({
      practice: makePracticeRepository(db),
      visitors: makeVisitorsRepository(db),
    });
    await service.saveResult(id, "es", {
      wpm: 40,
      accuracy: 95,
      elapsedTime: 61_600,
    });
    await service.saveResult(id, "es", {
      wpm: 41,
      accuracy: 96,
      elapsedTime: 1_400,
    });
    const rows = await db
      .select()
      .from(freePracticeStats)
      .where(eq(freePracticeStats.userId, id));
    expect(
      rows.map((r) => [r.language, r.wpm, r.accuracy, r.duration]).sort(),
    ).toEqual([
      ["es", 40, 95, 62],
      ["es", 41, 96, 1],
    ]);
  });
});
