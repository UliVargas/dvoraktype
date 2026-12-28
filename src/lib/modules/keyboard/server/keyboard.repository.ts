import { eq } from "drizzle-orm";
import { userSettings } from "../../../shared/server/database/schema";
import type { Database } from "../../../shared/server/database/transaction";
import type { LayoutPreferenceRepository } from "./keyboard.ports";

export function makeLayoutPreferenceRepository(
  db: Database,
): LayoutPreferenceRepository {
  return {
    async find(visitorId) {
      const [settings] = await db
        .select({ variant: userSettings.layoutVariant })
        .from(userSettings)
        .where(eq(userSettings.userId, visitorId));
      return settings?.variant;
    },
    async save(visitorId, variant) {
      await db
        .insert(userSettings)
        .values({ userId: visitorId, layoutVariant: variant })
        .onConflictDoUpdate({
          target: userSettings.userId,
          set: { layoutVariant: variant, updatedAt: new Date() },
        });
    },
  };
}
