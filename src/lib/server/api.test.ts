import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { sessionApiRoute } from "./api";
import { appError } from "./errors";

const SESSION = "0b9f2f7e-6c1e-4d0a-9d4e-3a1f5f0c2b11";
const schema = z.object({ wpm: z.number() });

async function post({
  session = SESSION,
  body = '{"wpm":30}',
  contentType = "application/json",
  save = vi.fn(async () => {}),
  log = vi.fn(),
} = {}) {
  const route = sessionApiRoute(schema, "RESULT_NOT_SAVED", save, log);
  const url = "http://localhost/api/practice/results";
  const response = await route({
    cookies: { get: () => session, set: () => {} },
    request: new Request(url, {
      method: "POST",
      body,
      headers: { "Content-Type": contentType },
    }),
    url: new URL(url),
  });
  return { status: response.status, body: await response.json(), save, log };
}

const failure = (code: string) => ({
  success: false,
  error: expect.objectContaining({ code, message: expect.any(String) }),
  timestamp: expect.any(String),
  path: "/api/practice/results",
});

describe("sessionApiRoute", () => {
  it("passes the validated input on and answers with the envelope", async () => {
    const { status, body, save } = await post();
    expect(save).toHaveBeenCalledWith(SESSION, { wpm: 30 });
    expect(status).toBe(200);
    expect(body).toEqual({
      success: true,
      data: null,
      timestamp: expect.any(String),
    });
    expect(new Date(body.timestamp).toISOString()).toBe(body.timestamp);
  });

  it("asks for a session before looking at the body", async () => {
    const { status, body, save } = await post({
      session: "",
      body: "{not json",
    });
    expect(status).toBe(401);
    expect(body).toEqual(failure("SESSION_REQUIRED"));
    expect(save).not.toHaveBeenCalled();
  });

  it.each([
    ["malformed JSON", { body: "{not json" }],
    ["a value the schema refuses", { body: '{"wpm":"fast"}' }],
    ["JSON that isn't an object", { body: "null" }],
    ["another content type", { contentType: "text/plain" }],
    ["a form", { contentType: "application/x-www-form-urlencoded" }],
  ])("refuses %s", async (_label, sent) => {
    const { status, body, save } = await post(sent);
    expect(status).toBe(400);
    expect(body).toEqual(failure("INVALID_REQUEST"));
    expect(save).not.toHaveBeenCalled();
  });

  it("says which fields the schema refused", async () => {
    const { body } = await post({ body: '{"wpm":"fast"}' });
    expect(body.error.details).toEqual([
      { field: "wpm", message: expect.any(String) },
    ]);
  });

  it("accepts JSON with a charset", async () => {
    const contentType = "application/json; charset=utf-8";
    expect((await post({ contentType })).status).toBe(200);
  });

  it("answers an expected error with its own code and status", async () => {
    const { status, body, log } = await post({
      save: vi.fn().mockRejectedValue(appError("LESSON_LOCKED")),
    });
    expect(status).toBe(403);
    expect(body).toEqual(failure("LESSON_LOCKED"));
    expect(log).not.toHaveBeenCalled();
  });

  it("logs an unexpected error and hides its details", async () => {
    const { status, body, log } = await post({
      save: vi.fn().mockRejectedValue(new Error("password failed")),
    });
    expect(status).toBe(503);
    expect(body).toEqual(failure("RESULT_NOT_SAVED"));
    expect(JSON.stringify(body)).not.toContain("password");
    expect(log).toHaveBeenCalledOnce();
  });

  // SvelteKit answers a body over its size limit by itself (413)
  it("leaves an error reading the body to the framework", async () => {
    const tooLarge = Object.assign(new Error("too large"), { status: 413 });
    const route = sessionApiRoute(schema, "RESULT_NOT_SAVED", async () => {});
    const request = new Request("http://localhost/", { method: "POST" });
    vi.spyOn(request, "text").mockRejectedValue(tooLarge);
    await expect(
      route({
        cookies: { get: () => SESSION, set: () => {} },
        request,
        url: new URL(request.url),
      }),
    ).rejects.toBe(tooLarge);
  });
});
