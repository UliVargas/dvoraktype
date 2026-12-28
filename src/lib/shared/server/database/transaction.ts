import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import type * as schema from "./schema";
import type {
  TransactionContext,
  TransactionRunner,
} from "./transaction.ports";

export type Database = PostgresJsDatabase<typeof schema>;
type Executor = Pick<Database, "select" | "insert" | "update" | "delete">;

// READ COMMITTED never raises serialization conflicts, so nothing is retried. Work
// that reads what others write must first lock a row they also write.
export function makeTransactionRunner(db: Database): TransactionRunner {
  return {
    run: (work) =>
      db.transaction((tx) => work(tx as unknown as TransactionContext)),
  };
}

export function executorOf(db: Database, ctx?: TransactionContext): Executor {
  return ctx ? (ctx as unknown as Executor) : db;
}
