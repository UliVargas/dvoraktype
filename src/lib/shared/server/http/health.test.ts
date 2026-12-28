import { describe, expect, it, vi } from "vitest";
import { isHealthy } from "./health";

describe("isHealthy", () => {
  it("is true when the database answers", async () => {
    expect(await isHealthy(async () => {})).toBe(true);
  });

  it("is false when the database doesn't answer in time", async () => {
    vi.useFakeTimers();
    try {
      const pending = isHealthy(() => new Promise(() => {}), {
        timeoutMs: 2000,
      });
      await vi.advanceTimersByTimeAsync(2000);
      expect(await pending).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it("is false when the database refuses", async () => {
    expect(await isHealthy(() => Promise.reject(new Error("down")))).toBe(
      false,
    );
  });
});
