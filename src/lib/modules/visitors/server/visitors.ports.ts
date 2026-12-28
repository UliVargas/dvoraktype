import type { TransactionContext } from "../../../shared/server/database/transaction.ports";

export interface VisitorsRepository {
  /** Stores the visitor unless already known. Everything they own needs it first. */
  ensure(visitorId: string, ctx?: TransactionContext): Promise<void>;
}
