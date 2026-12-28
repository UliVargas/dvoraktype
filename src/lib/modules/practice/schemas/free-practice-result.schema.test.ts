import { describe, expect, it } from "vitest";
import { freePracticeResultSchema } from "./free-practice-result.schema";

describe("freePracticeResultSchema", () => {
  const valid = { wpm: "60", accuracy: "95", elapsedTime: "30000" };

  it("accepts bounded numbers", () => {
    expect(freePracticeResultSchema.parse(valid)).toEqual({
      wpm: 60,
      accuracy: 95,
      elapsedTime: 30000,
    });
  });

  it.each([
    ["NaN wpm", { wpm: "NaN" }],
    ["accuracy above 100", { accuracy: "101" }],
    ["negative elapsedTime", { elapsedTime: "-5" }],
    ["elapsedTime above one hour", { elapsedTime: String(60 * 60 * 1000 + 1) }],
  ])("rejects %s", (_label, override) => {
    expect(
      freePracticeResultSchema.safeParse({ ...valid, ...override }).success,
    ).toBe(false);
  });
});
