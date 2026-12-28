import { appError } from "../../../server/errors";
import type { VisitorsRepository } from "../../visitors/server/visitors.ports";
import type {
  AttemptLimiter,
  FeedbackRepository,
  FeedbackService,
} from "./feedback.ports";

interface Dependencies {
  feedback: FeedbackRepository;
  visitors: VisitorsRepository;
  limiter: AttemptLimiter;
}

export function makeFeedbackService({
  feedback: repository,
  visitors,
  limiter,
}: Dependencies): FeedbackService {
  return {
    async submit({ visitorId, ip }, feedback) {
      const keys = [`ip:${ip}`, `session:${visitorId}`];
      if (!limiter.takeAll(keys)) throw appError("FEEDBACK_LIMIT_REACHED");
      try {
        await visitors.ensure(visitorId);
        await repository.create(visitorId, feedback);
      } catch (error) {
        // A failed save shouldn't count against the visitor's quota
        limiter.release(keys);
        throw error;
      }
    },
  };
}
