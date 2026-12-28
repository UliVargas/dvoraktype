// At most 5 messages per hour per client IP and per visitor
export const FEEDBACK_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 };
