declare const opaque: unique symbol;

/** Opaque on purpose: services pass it on, only the database adapter opens it. */
export interface TransactionContext {
  readonly [opaque]: true;
}

export interface TransactionRunner {
  /** Commits when `work` resolves and rolls everything back when it rejects. */
  run<T>(work: (ctx: TransactionContext) => Promise<T>): Promise<T>;
}
