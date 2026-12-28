import { describe, expect, it } from "vitest";
import {
  clientIp,
  normalizeForwardedOrigin,
  parseTrustedProxyHops,
} from "./forwarded-headers";

describe("normalizeForwardedOrigin", () => {
  it("keeps the first value of a list and leaves the rest alone", () => {
    const headers = {
      "x-forwarded-proto": "https, http",
      "x-forwarded-host": "dvoraktype.com,proxy.internal",
      "x-forwarded-for": "1.1.1.1, 2.2.2.2",
    };
    normalizeForwardedOrigin(headers);
    expect(headers).toEqual({
      "x-forwarded-proto": "https",
      "x-forwarded-host": "dvoraktype.com",
      "x-forwarded-for": "1.1.1.1, 2.2.2.2",
    });
  });

  it("reads a request that came without a proxy as plain http", () => {
    const headers = { host: "localhost:3000" };
    normalizeForwardedOrigin(headers);
    expect(headers).toEqual({
      host: "localhost:3000",
      "x-forwarded-proto": "http",
    });
  });
});

describe("parseTrustedProxyHops", () => {
  it.each([
    [undefined, 1],
    ["1", 1],
    ["0", 0],
    ["2", 2],
  ])("reads %s as %i", (raw, expected) => {
    expect(parseTrustedProxyHops(raw, () => {})).toBe(expected);
  });

  it.each([[""], ["abc"], ["1.5"], ["-1"]])(
    "falls back to 1 and warns for %j",
    (raw) => {
      const warnings: string[] = [];
      expect(parseTrustedProxyHops(raw, (m) => warnings.push(m))).toBe(1);
      expect(warnings).toHaveLength(1);
    },
  );
});

describe("clientIp", () => {
  it("uses the entry added by the trusted proxy, not one the client sent", () => {
    // The client spoofed 1.2.3.4; the edge appended the address it saw
    expect(clientIp("1.2.3.4, 203.0.113.7", "100.64.0.2", 1)).toBe(
      "203.0.113.7",
    );
    // An edge that overwrites the header leaves a single entry
    expect(clientIp("203.0.113.7", "100.64.0.2", 1)).toBe("203.0.113.7");
  });

  it("walks back one entry per trusted proxy", () => {
    expect(clientIp("1.2.3.4, 203.0.113.7, 10.0.0.1", "10.0.0.2", 2)).toBe(
      "203.0.113.7",
    );
  });

  it("ignores the header when no proxy is trusted", () => {
    expect(clientIp("1.2.3.4", "127.0.0.1", 0)).toBe("127.0.0.1");
  });

  it("falls back to the socket address when the header is shorter than the trusted chain", () => {
    expect(clientIp("203.0.113.7", "10.0.0.2", 2)).toBe("10.0.0.2");
  });

  it("falls back to the socket address", () => {
    expect(clientIp(undefined, "127.0.0.1", 1)).toBe("127.0.0.1");
    expect(clientIp("", "127.0.0.1", 1)).toBe("127.0.0.1");
  });
});
