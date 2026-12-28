import { describe, expect, it } from "vitest";
import { parseLayoutRequest } from "./layout.schema";

describe("parseLayoutRequest", () => {
  it("accepts a known variant sent as JSON", () => {
    expect(
      parseLayoutRequest("application/json", '{"variant":"us-dvorak-intl"}'),
    ).toEqual({
      ok: true,
      variant: "us-dvorak-intl",
    });
    expect(
      parseLayoutRequest(
        "application/json; charset=utf-8",
        '{"variant":"es-dvorak-xkb"}',
      ),
    ).toEqual({ ok: true, variant: "es-dvorak-xkb" });
  });

  it.each([
    ["malformed JSON", "application/json", "{not json"],
    ["unknown variant", "application/json", '{"variant":"qwerty"}'],
    ["missing variant", "application/json", "{}"],
    ["non-object JSON", "application/json", "null"],
    [
      "form content type",
      "application/x-www-form-urlencoded",
      '{"variant":"es-dvorak-xkb"}',
    ],
    ["text/plain content type", "text/plain", '{"variant":"es-dvorak-xkb"}'],
    ["missing content type", null, '{"variant":"es-dvorak-xkb"}'],
  ])("rejects %s", (_label, contentType, body) => {
    expect(parseLayoutRequest(contentType, body).ok).toBe(false);
  });
});
