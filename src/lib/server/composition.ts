import { db, pingDb } from "../shared/server/database";
import { makeTransactionRunner } from "../shared/server/database/transaction";
import { createRateLimiter } from "../shared/server/rate-limit";
import { FEEDBACK_LIMIT } from "../modules/feedback/feedback-limits";
import type { FeedbackService } from "../modules/feedback/server/feedback.ports";
import { makeFeedbackRepository } from "../modules/feedback/server/feedback.repository";
import { makeFeedbackService } from "../modules/feedback/server/feedback.service";
import type { KeyboardService } from "../modules/keyboard/server/keyboard.ports";
import { makeLayoutPreferenceRepository } from "../modules/keyboard/server/keyboard.repository";
import { makeKeyboardService } from "../modules/keyboard/server/keyboard.service";
import type { LessonsService } from "../modules/lessons/server/lessons.ports";
import { makeLessonsRepository } from "../modules/lessons/server/lessons.repository";
import { makeLessonsService } from "../modules/lessons/server/lessons.service";
import type { PracticeService } from "../modules/practice/server/practice.ports";
import { makePracticeRepository } from "../modules/practice/server/practice.repository";
import { makePracticeService } from "../modules/practice/server/practice.service";
import { makeVisitorsRepository } from "../modules/visitors/server/visitors.repository";

// The only place that wires adapters into services. Routes take them from here.

/** For the health check. */
export const pingDatabase = pingDb;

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

export const lessonsService: LessonsService = makeLessonsService({
  lessons: makeLessonsRepository(db),
  visitors,
  transactions: makeTransactionRunner(db),
});
