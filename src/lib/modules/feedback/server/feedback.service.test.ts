import { describe, expect, it } from "vitest";
import { createRateLimiter } from "../../../shared/server/rate-limit";
import type { Feedback } from "./feedback.entity";
import { makeFeedbackService } from "./feedback.service";

const message: Feedback = { type: "bug", message: "The Ñ key is missing" };

function setup() {
  const saved: [string, Feedback][] = [];
  const known: string[] = [];
  const state = { failing: false };
  const service = makeFeedbackService({
    visitors: { ensure: async (id) => void known.push(id) },
    feedback: {
      create: async (id, feedback) => {
        if (state.failing) throw new Error("database down");
        if (!known.includes(id)) throw new Error("unknown visitor");
        saved.push([id, feedback]);
      },
    },
    limiter: createRateLimiter({ limit: 1, windowMs: 1000, now: () => 0 }),
  });
  return { service, saved, state };
}

describe("feedback service", () => {
  it("saves the message of a visitor it didn't know", async () => {
    const { service, saved } = setup();
    await service.submit({ visitorId: "a", ip: "1" }, message);
    expect(saved).toEqual([["a", message]]);
  });

  it.each([
    ["the same IP", { visitorId: "b", ip: "1" }],
    ["the same visitor", { visitorId: "a", ip: "2" }],
  ])("rejects messages over the limit from %s", async (_who, sender) => {
    const { service, saved } = setup();
    await service.submit({ visitorId: "a", ip: "1" }, message);
    await expect(service.submit(sender, message)).rejects.toMatchObject({
      code: "FEEDBACK_LIMIT_REACHED",
      status: 429,
    });
    expect(saved).toHaveLength(1);
  });

  it("doesn't spend the quota when saving fails", async () => {
    const { service, saved, state } = setup();
    state.failing = true;
    await expect(
      service.submit({ visitorId: "a", ip: "1" }, message),
    ).rejects.toThrow("database down");
    state.failing = false;
    await service.submit({ visitorId: "a", ip: "1" }, message);
    expect(saved).toHaveLength(1);
  });
});
