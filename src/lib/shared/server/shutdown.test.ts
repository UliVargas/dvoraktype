import { describe, expect, it, vi } from "vitest";
import { createShutdown } from "./shutdown";

describe("createShutdown", () => {
  it("stops accepting connections, closes the pool, then exits 0", async () => {
    const order: string[] = [];
    const exit = vi.fn((code: number) => order.push(`exit:${code}`));
    const shutdown = createShutdown({
      server: {
        close: (cb: () => void) => {
          order.push("server");
          cb();
        },
        // Idle keep-alive sockets would otherwise hold close() for seconds
        closeIdleConnections: () => order.push("idle"),
      },
      closeDb: async () => {
        order.push("db");
      },
      timeoutMs: 1000,
      exit,
      log: () => {},
    });
    await shutdown("SIGTERM");
    expect(order).toEqual(["server", "idle", "db", "exit:0"]);
  });

  it("forces exit 1 when closing hangs past the timeout", async () => {
    vi.useFakeTimers();
    try {
      const exit = vi.fn();
      const shutdown = createShutdown({
        server: { close: () => {} },
        closeDb: async () => {},
        timeoutMs: 1000,
        exit,
        log: () => {},
      });
      void shutdown("SIGTERM");
      await vi.advanceTimersByTimeAsync(1000);
      expect(exit).toHaveBeenCalledWith(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("exits 1 when closing the database pool fails", async () => {
    const exit = vi.fn();
    const shutdown = createShutdown({
      server: { close: (cb: () => void) => cb() },
      closeDb: async () => {
        throw new Error("pool end failed");
      },
      timeoutMs: 1000,
      exit,
      log: () => {},
    });
    await expect(shutdown("SIGTERM")).resolves.toBeUndefined();
    expect(exit).toHaveBeenCalledWith(1);
  });

  it("only runs once when the signal repeats", async () => {
    let closes = 0;
    const shutdown = createShutdown({
      server: {
        close: (cb: () => void) => {
          closes++;
          cb();
        },
      },
      closeDb: async () => {},
      timeoutMs: 1000,
      exit: () => {},
      log: () => {},
    });
    await Promise.all([shutdown("SIGTERM"), shutdown("SIGINT")]);
    expect(closes).toBe(1);
  });
});
