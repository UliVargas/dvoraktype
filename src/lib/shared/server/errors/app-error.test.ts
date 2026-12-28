import { describe, expect, it, vi } from "vitest";
import { makeAppErrors, toFailure } from "./app-error";

const appError = makeAppErrors({
  ORDER_LOCKED: { message: "The order is locked", status: 403 },
  NOT_SAVED: { message: "Try again later", status: 503 },
});

describe("toFailure", () => {
  it("answers an expected error with its own status and message", () => {
    const log = vi.fn();
    expect(
      toFailure(appError("ORDER_LOCKED"), appError("NOT_SAVED"), log),
    ).toEqual({
      status: 403,
      message: "The order is locked",
    });
    expect(log).not.toHaveBeenCalled();
  });

  it("logs an unexpected error and hides its details", () => {
    const log = vi.fn();
    // Driver errors carry a code too, but they aren't ours
    const driver = Object.assign(new Error("password authentication failed"), {
      code: "28P01",
    });
    expect(toFailure(driver, appError("NOT_SAVED"), log)).toEqual({
      status: 503,
      message: "Try again later",
    });
    expect(log).toHaveBeenCalledWith(
      expect.stringContaining("NOT_SAVED"),
      driver,
    );
  });
});
