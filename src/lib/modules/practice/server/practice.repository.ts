import { freePracticeStats } from "../../../shared/server/database/schema";
import type { Database } from "../../../shared/server/database/transaction";
import type { PracticeRepository } from "./practice.ports";

export function makePracticeRepository(db: Database): PracticeRepository {
  return {
    async create(visitorId, { language, wpm, accuracy, durationSeconds }) {
      await db.insert(freePracticeStats).values({
        userId: visitorId,
        language,
        wpm,
        accuracy,
        duration: durationSeconds,
      });
    },
  };
}
