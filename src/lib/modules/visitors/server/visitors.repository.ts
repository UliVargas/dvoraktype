import { users } from "../../../shared/server/database/schema";
import {
  executorOf,
  type Database,
} from "../../../shared/server/database/transaction";
import type { VisitorsRepository } from "./visitors.ports";

export function makeVisitorsRepository(db: Database): VisitorsRepository {
  return {
    // Atomic: loaders run in parallel, so select-then-insert races on users_pkey
    async ensure(visitorId, ctx) {
      await executorOf(db, ctx)
        .insert(users)
        .values({ id: visitorId })
        .onConflictDoNothing({ target: users.id });
    },
  };
}
