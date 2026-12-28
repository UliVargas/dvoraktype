import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { users } from "../../../shared/server/database/schema";
import {
  openTestDatabase,
  testDatabaseUrl,
} from "../../../shared/server/database/test-database";
import type { Database } from "../../../shared/server/database/transaction";
import { makeLayoutPreferenceRepository } from "./keyboard.repository";

describe.skipIf(!testDatabaseUrl)("layout preference (Postgres)", () => {
  let db: Database;
  let close: () => Promise<void>;
  beforeAll(async () => ({ db, close } = await openTestDatabase()));
  afterAll(() => close?.());

  it("keeps only the last choice of each visitor", async () => {
    const id = crypto.randomUUID();
    await db.insert(users).values({ id });
    const preferences = makeLayoutPreferenceRepository(db);
    expect(await preferences.find(id)).toBeUndefined();
    await preferences.save(id, "us-dvorak-intl");
    await preferences.save(id, "latam-dvorak-xkb");
    expect(await preferences.find(id)).toBe("latam-dvorak-xkb");
  });
});
