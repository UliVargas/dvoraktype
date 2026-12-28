import { describe, expect, it, vi } from "vitest";
import { createHealthHandler } from "./health";

describe("createHealthHandler", () => {
  function fakeRes() {
    const res = {
      statusCode: 200,
      body: undefined as unknown,
      status(c: number) {
        res.statusCode = c;
        return res;
      },
      json(b: unknown) {
        res.body = b;
        return res;
      },
    };
    return res;
  }

  it("responds 200 when the database answers", async () => {
    const res = fakeRes();
    await createHealthHandler(async () => {})({} as never, res as never);
    expect([res.statusCode, res.body]).toEqual([200, { status: "ok" }]);
  });

  it("responds 503 when the database doesn't answer in time", async () => {
    vi.useFakeTimers();
    try {
      const res = fakeRes();
      const pending = createHealthHandler(() => new Promise(() => {}), {
        timeoutMs: 2000,
      })({} as never, res as never);
      await vi.advanceTimersByTimeAsync(2000);
      await pending;
      expect([res.statusCode, res.body]).toEqual([
        503,
        { status: "unavailable" },
      ]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("responds 503 when the database doesn't", async () => {
    const res = fakeRes();
    await createHealthHandler(async () => {
      throw new Error("down");
    })({} as never, res as never);
    expect([res.statusCode, res.body]).toEqual([
      503,
      { status: "unavailable" },
    ]);
  });
});
