import { describe, expect, it, vi } from "vitest";
import { makeCloseBeforeExit } from "./shutdown";

const setup = (close: () => Promise<unknown>) => {
  const exit = vi.fn();
  const log = vi.fn();
  return {
    exit,
    log,
    shutdown: makeCloseBeforeExit({ close, timeoutMs: 1000, exit, log }),
  };
};

describe("makeCloseBeforeExit", () => {
  it("exits 0 only after closing", async () => {
    let finishClosing = () => {};
    const { exit, shutdown } = setup(
      () => new Promise<void>((resolve) => (finishClosing = resolve)),
    );
    const done = shutdown();
    expect(exit).not.toHaveBeenCalled();
    finishClosing();
    await done;
    expect(exit.mock.calls).toEqual([[0]]);
  });

  it("forces exit 1 when closing hangs past the timeout", async () => {
    vi.useFakeTimers();
    try {
      const { exit, shutdown } = setup(() => new Promise(() => {}));
      void shutdown();
      await vi.advanceTimersByTimeAsync(1000);
      expect(exit.mock.calls).toEqual([[1]]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("exits 1 and says why when closing fails", async () => {
    const { exit, log, shutdown } = setup(() =>
      Promise.reject(new Error("pool is broken")),
    );
    await shutdown();
    expect(exit.mock.calls).toEqual([[1]]);
    expect(log).toHaveBeenCalledWith("Shutdown failed: pool is broken");
  });
});
