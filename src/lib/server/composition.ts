import { db } from "../shared/server/database";
import { createRateLimiter } from "../shared/server/rate-limit";
import { FEEDBACK_LIMIT } from "../modules/feedback/feedback-limits";
import type { FeedbackService } from "../modules/feedback/server/feedback.ports";
import { makeFeedbackRepository } from "../modules/feedback/server/feedback.repository";
import { makeFeedbackService } from "../modules/feedback/server/feedback.service";
import type { KeyboardService } from "../modules/keyboard/server/keyboard.ports";
import { makeLayoutPreferenceRepository } from "../modules/keyboard/server/keyboard.repository";
import { makeKeyboardService } from "../modules/keyboard/server/keyboard.service";
import type { PracticeService } from "../modules/practice/server/practice.ports";
import { makePracticeRepository } from "../modules/practice/server/practice.repository";
import { makePracticeService } from "../modules/practice/server/practice.service";
import { makeVisitorsRepository } from "../modules/visitors/server/visitors.repository";

// The only place that wires adapters into services. Routes take them from here.

const visitors = makeVisitorsRepository(db);

export const feedbackService: FeedbackService = makeFeedbackService({
  feedback: makeFeedbackRepository(db),
  visitors,
  limiter: createRateLimiter(FEEDBACK_LIMIT),
});

export const keyboardService: KeyboardService = makeKeyboardService({
  preferences: makeLayoutPreferenceRepository(db),
  visitors,
});

export const practiceService: PracticeService = makePracticeService({
  practice: makePracticeRepository(db),
  visitors,
});
