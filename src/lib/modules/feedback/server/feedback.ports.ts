import type { Feedback } from "./feedback.entity";

export interface FeedbackRepository {
  create(visitorId: string, feedback: Feedback): Promise<void>;
}

/** Counts attempts per key within a time window. */
export interface AttemptLimiter {
  /** Records an attempt for every key, or for none when any is over its limit. */
  takeAll(keys: readonly string[]): boolean;
  /** Gives back attempts that did not complete. */
  release(keys: readonly string[]): void;
}

export interface FeedbackService {
  submit(
    sender: { visitorId: string; ip: string | undefined },
    feedback: Feedback,
  ): Promise<void>;
}
