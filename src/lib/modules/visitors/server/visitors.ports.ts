import type { TransactionContext } from "../../../shared/server/database/transaction.ports";

export interface VisitorsRepository {
  // Everything a visitor owns needs their row first
  ensure(visitorId: string, ctx?: TransactionContext): Promise<void>;
}
