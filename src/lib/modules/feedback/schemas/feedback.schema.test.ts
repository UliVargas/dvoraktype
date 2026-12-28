import { describe, expect, it } from "vitest";
import { feedbackSchema, isHoneypotFilled } from "./feedback.schema";

describe("feedbackSchema", () => {
  const valid = { type: "bug", message: "Algo no funciona bien aquí." };

  it("accepts a normal submission, with or without an empty honeypot", () => {
    expect(feedbackSchema.safeParse(valid).success).toBe(true);
    expect(feedbackSchema.safeParse({ ...valid, website: "" }).success).toBe(
      true,
    );
  });

  it("keeps the existing minimum length and type rules", () => {
    expect(
      feedbackSchema.safeParse({ ...valid, message: "corto" }).success,
    ).toBe(false);
    expect(feedbackSchema.safeParse({ ...valid, type: "spam" }).success).toBe(
      false,
    );
  });

  it("rejects messages longer than 2000 characters", () => {
    expect(
      feedbackSchema.safeParse({ ...valid, message: "a".repeat(2000) }).success,
    ).toBe(true);
    expect(
      feedbackSchema.safeParse({ ...valid, message: "a".repeat(2001) }).success,
    ).toBe(false);
  });
});

describe("isHoneypotFilled", () => {
  it("flags submissions where the hidden field was filled", () => {
    expect(isHoneypotFilled({ website: "http://spam.example" })).toBe(true);
    expect(isHoneypotFilled({ website: "" })).toBe(false);
    expect(isHoneypotFilled({})).toBe(false);
  });
});
