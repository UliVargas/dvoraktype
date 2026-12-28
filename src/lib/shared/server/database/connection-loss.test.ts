import { createServer, connect, type AddressInfo, type Socket } from "node:net";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as schema from "./schema";
import { openTestDatabase, testDatabaseUrl } from "./test-database";
import {
  executorOf,
  makeTransactionRunner,
  type Database,
} from "./transaction";

// These cover patches/postgres@3.4.9.patch. Without it, a connection that
// closes mid-query can stop the process or leave later queries unanswered.
describe.skipIf(!testDatabaseUrl)("losing the connection (Postgres)", () => {
  let db: Database;
  let close: () => Promise<void>;
  beforeAll(async () => ({ db, close } = await openTestDatabase()));
  afterAll(() => close?.());

  it("fails the transaction, not the process, when PostgreSQL ends it", async () => {
    const client = postgres(testDatabaseUrl!, { max: 1 });
    const pool = drizzle(client, { schema });
    try {
      let onPid: (pid: number) => void;
      const pid = new Promise<number>((resolve) => (onPid = resolve));
      const work = makeTransactionRunner(pool).run(async (ctx) => {
        const tx = executorOf(pool, ctx);
        const [row] = await tx
          .select({ pid: sql<number>`pg_backend_pid()` })
          .from(sql`(select 1) as one`);
        onPid(row.pid);
        await tx.select({ nap: sql`pg_sleep(5)` }).from(sql`(select 1) as one`);
      });
      const failure = expect(work).rejects.toThrow();
      await db.execute(sql`select pg_sleep(0.1)`); // let the nap start
      await db.execute(sql`select pg_terminate_backend(${await pid})`);
      await failure;
      // The crash came from a later write, outside any promise
      await db.execute(sql`select pg_sleep(0.1)`);
    } finally {
      await client.end({ timeout: 0 });
    }
  });

  it("answers the queries that follow a network reset", async () => {
    const { hostname, port } = new URL(testDatabaseUrl!);
    const sockets = new Set<Socket>();
    const proxy = createServer((incoming) => {
      const outgoing = connect(Number(port || 5432), hostname);
      sockets.add(incoming);
      incoming.pipe(outgoing).pipe(incoming);
      const end = () => {
        sockets.delete(incoming);
        incoming.destroy();
        outgoing.destroy();
      };
      for (const socket of [incoming, outgoing])
        socket.on("error", end).on("close", end);
    });
    await new Promise<void>((resolve) => proxy.listen(0, "127.0.0.1", resolve));
    const url = new URL(testDatabaseUrl!);
    url.hostname = "127.0.0.1";
    url.port = String((proxy.address() as AddressInfo).port);
    const client = postgres(url.toString(), { max: 10, backoff: () => 0 });
    const settled = (query: Promise<unknown>) =>
      query.then(
        () => "answered",
        () => "answered",
      );

    try {
      for (let round = 0; round < 8; round++) {
        const older = client`select pg_sleep(0.03)`.execute();
        const waiting = settled(client`select pg_sleep(9)`.execute());
        await settled(older);
        for (const socket of sockets) socket.resetAndDestroy();
        await waiting;
        await Promise.all([
          settled(client`select 1`),
          settled(client`select 2`),
        ]);
      }
      // The pool reconnects instead of failing forever
      await expect(client`select 3 as value`).resolves.toMatchObject([
        { value: 3 },
      ]);
    } finally {
      await client.end({ timeout: 0 });
      proxy.close();
    }
  });

  // The driver asks for the array types on every new connection, in a promise of
  // its own. Vitest fails the run on an unhandled rejection.
  const TYPES_QUERY = "pg_catalog.pg_type";

  const starts: [string, (client: postgres.Sql) => Promise<unknown>][] = [
    ["query", (client) => client`select 1`],
    ["transaction", (client) => client.begin((tx) => tx`select 1`)],
  ];

  it.each(starts)(
    "fails a %s whose connection resets loading the types",
    async (_, start) => {
      let resets = 0;
      const proxy = await openProxy((data, incoming) => {
        if (resets > 0 || !data.includes(TYPES_QUERY)) return data;
        resets++;
        incoming.resetAndDestroy();
      });
      const client = postgres(proxy.url, { max: 1, backoff: () => 0 });
      try {
        await expect(start(client)).rejects.toMatchObject({
          code: "ECONNRESET",
        });
        expect(resets).toBe(1);
        await expect(client`select 3 as value`).resolves.toMatchObject([
          { value: 3 },
        ]);
      } finally {
        await client.end({ timeout: 0 });
        proxy.close();
      }
    },
  );

  // The driver's own promise ignores the error, so the caller must get it
  it.each(starts)(
    "fails a %s when PostgreSQL refuses the types",
    async (_, start) => {
      const proxy = await openProxy((data) =>
        // Same length: the protocol's messages carry their size
        Buffer.from(
          data.toString("latin1").replaceAll(TYPES_QUERY, "pg_catalog.no_type"),
          "latin1",
        ),
      );
      const client = postgres(proxy.url, { max: 1 });
      try {
        await expect(start(client)).rejects.toMatchObject({ code: "42P01" });
        await expect(client`select 3 as value`).resolves.toMatchObject([
          { value: 3 },
        ]);
      } finally {
        await client.end({ timeout: 0 });
        proxy.close();
      }
    },
  );
});

/** A proxy to the test database; `forward` may change or hold back what is sent. */
async function openProxy(
  forward: (data: Buffer, incoming: Socket) => Buffer | undefined,
) {
  const url = new URL(testDatabaseUrl!);
  const { hostname, port } = url;
  const proxy = createServer((incoming) => {
    const outgoing = connect(Number(port || 5432), hostname);
    incoming.on("data", (data: Buffer) => {
      const sent = forward(data, incoming);
      if (sent) outgoing.write(sent);
    });
    outgoing.pipe(incoming);
    const end = () => {
      incoming.destroy();
      outgoing.destroy();
    };
    for (const socket of [incoming, outgoing])
      socket.on("error", end).on("close", end);
  });
  await new Promise<void>((resolve) => proxy.listen(0, "127.0.0.1", resolve));
  url.hostname = "127.0.0.1";
  url.port = String((proxy.address() as AddressInfo).port);
  return { url: url.toString(), close: () => proxy.close() };
}
