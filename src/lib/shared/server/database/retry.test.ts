import { describe, expect, it, vi } from "vitest";
import { dbErrorCode, isTransientDbError, retryWithBackoff } from "./retry";

describe("retryWithBackoff", () => {
  const noSleep = vi.fn(async () => {});

  it("returns the first successful result", async () => {
    const fn = vi
      .fn()
      .mockRejectedValueOnce(
        Object.assign(new Error("down"), { code: "ECONNREFUSED" }),
      )
      .mockResolvedValue("ok");
    await expect(
      retryWithBackoff(fn, {
        attempts: 3,
        baseMs: 100,
        maxMs: 1000,
        sleep: noSleep,
      }),
    ).resolves.toBe("ok");
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("waits with exponential backoff capped at maxMs", async () => {
    const sleep = vi.fn<(ms: number) => Promise<void>>(async () => {});
    const err = Object.assign(new Error("down"), { code: "ECONNREFUSED" });
    await expect(
      retryWithBackoff(() => Promise.reject(err), {
        attempts: 5,
        baseMs: 100,
        maxMs: 500,
        sleep,
      }),
    ).rejects.toBe(err);
    expect(sleep.mock.calls.map((c) => c[0])).toEqual([100, 200, 400, 500]);
  });

  it("does not retry errors that aren't transient", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("syntax error at or near"));
    await expect(
      retryWithBackoff(fn, {
        attempts: 5,
        baseMs: 1,
        maxMs: 1,
        sleep: noSleep,
      }),
    ).rejects.toThrow("syntax");
    expect(fn).toHaveBeenCalledTimes(1);
  });
});

describe("isTransientDbError", () => {
  it.each([
    "ECONNREFUSED",
    "ENOTFOUND",
    "ETIMEDOUT",
    "EAI_AGAIN",
    "ECONNRESET",
    "CONNECT_TIMEOUT",
    "57P03",
    "55P03",
  ])("treats %s as transient", (code) =>
    expect(isTransientDbError(Object.assign(new Error("x"), { code }))).toBe(
      true,
    ),
  );

  it("looks through wrapped errors (drizzle puts the driver error in cause)", () => {
    const wrapped = new Error("Failed query", {
      cause: Object.assign(new Error("x"), { code: "ECONNRESET" }),
    });
    expect(isTransientDbError(wrapped)).toBe(true);
  });

  it("reports the code found in the cause chain", () => {
    const wrapped = new Error("Failed query", {
      cause: Object.assign(new Error("x"), { code: "55P03" }),
    });
    expect(dbErrorCode(wrapped)).toBe("55P03");
    expect(dbErrorCode(new Error("plain"))).toBeUndefined();
  });

  it.each([["42601"], ["28P01"], [undefined]])(
    "treats %s as permanent",
    (code) => {
      expect(isTransientDbError(Object.assign(new Error("x"), { code }))).toBe(
        false,
      );
    },
  );
});
