import { feedbacks } from "../../../shared/server/database/schema";
import type { Database } from "../../../shared/server/database/transaction";
import type { FeedbackRepository } from "./feedback.ports";

export function makeFeedbackRepository(db: Database): FeedbackRepository {
  return {
    async create(visitorId, { type, message }) {
      await db.insert(feedbacks).values({ userId: visitorId, type, message });
    },
  };
}
