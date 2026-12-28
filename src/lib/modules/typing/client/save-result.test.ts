import { afterEach, describe, expect, it, vi } from "vitest";
import { SAVE_ERROR_MESSAGE, saveResult } from "./save-result";

const answer = (work: () => Promise<Response>) => {
  const fetchMock = vi.fn<typeof fetch>(work);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};
afterEach(() => vi.unstubAllGlobals());

describe("saveResult", () => {
  it("sends the result as JSON and reports nothing when it was saved", async () => {
    const fetchMock = answer(async () => Response.json({ success: true }));
    expect(await saveResult("/api/x", { wpm: 30 })).toBeUndefined();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/x");
    expect(init).toMatchObject({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: '{"wpm":30}',
    });
  });

  it.each([400, 401, 403, 500, 503])("reports a %i answer", async (status) => {
    answer(async () => new Response(null, { status }));
    expect(await saveResult("/api/x", {})).toBe(SAVE_ERROR_MESSAGE);
  });

  it("reports a network failure", async () => {
    answer(() => Promise.reject(new TypeError("Failed to fetch")));
    expect(await saveResult("/api/x", {})).toBe(SAVE_ERROR_MESSAGE);
  });

  it("reports a server that never answers", async () => {
    vi.stubGlobal(
      "fetch",
      (_url: string, { signal }: RequestInit) =>
        new Promise((_, reject) =>
          signal!.addEventListener("abort", () => reject(signal!.reason)),
        ),
    );
    expect(await saveResult("/api/x", {}, { timeoutMs: 5 })).toBe(
      SAVE_ERROR_MESSAGE,
    );
  });
});
