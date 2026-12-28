import { describe, expect, it } from "vitest";
import { lessons } from "../lesson-catalog";
import { exerciseResultSchema } from "./exercise-result.schema";

const second = lessons[1];

describe("exerciseResultSchema", () => {
  const valid = {
    lessonId: second.id,
    exerciseId: "L1-E1",
    wpm: "42",
    accuracy: "97",
  };

  it("accepts form strings and coerces them to integers", () => {
    expect(exerciseResultSchema.parse(valid)).toEqual({
      lessonId: second.id,
      exerciseId: "L1-E1",
      wpm: 42,
      accuracy: 97,
    });
  });

  it.each([
    ["NaN wpm", { wpm: "NaN" }],
    ["non-numeric wpm", { wpm: "fast" }],
    ["negative wpm", { wpm: "-1" }],
    ["wpm above 300", { wpm: "301" }],
    ["fractional wpm", { wpm: "42.5" }],
    ["accuracy above 100", { accuracy: "101" }],
    ["empty lessonId", { lessonId: "" }],
  ])("rejects %s", (_label, override) => {
    expect(
      exerciseResultSchema.safeParse({ ...valid, ...override }).success,
    ).toBe(false);
  });

  it("drops client-sent passed and isLastExercise fields", () => {
    const parsed = exerciseResultSchema.parse({
      ...valid,
      passed: "true",
      isLastExercise: "true",
    });
    expect(parsed).not.toHaveProperty("passed");
    expect(parsed).not.toHaveProperty("isLastExercise");
  });
});
