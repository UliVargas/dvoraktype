// What the proxy in front of the app says about the original request

/**
 * With several proxies in a row, these headers can hold a list. The first value
 * is what the visitor used. SvelteKit takes the header whole and answers 400 to
 * every page when it holds a list. It also assumes https when there is no
 * proxy, and then rejects the forms of a page opened over plain http.
 */
export function normalizeForwardedOrigin(
  headers: Record<string, string | string[] | undefined>,
): void {
  for (const name of ["x-forwarded-proto", "x-forwarded-host"]) {
    const value = headers[name];
    if (typeof value === "string") headers[name] = value.split(",")[0].trim();
  }
  headers["x-forwarded-proto"] ||= "http";
}

/**
 * TRUSTED_PROXY_HOPS as a non-negative integer. Anything else falls back to 1
 * (Railway's edge) with a warning: silently using 0 would rate-limit every
 * client by the edge's address, in a single shared bucket.
 */
export function parseTrustedProxyHops(
  raw: string | undefined,
  warn: (message: string) => void,
): number {
  if (raw === undefined) return 1;
  const hops = Number(raw);
  if (raw.trim() !== "" && Number.isInteger(hops) && hops >= 0) return hops;
  warn(`Invalid TRUSTED_PROXY_HOPS ${JSON.stringify(raw)}, using 1`);
  return 1;
}

/**
 * Client IP for rate limiting. Each trusted proxy appends the address it saw
 * to X-Forwarded-For, so the client's address is `trustedHops` entries from the
 * end; anything before it may have been sent by the client itself. Railway's
 * edge is one hop (whether it appends to or overwrites the header). With no
 * trusted proxies, or a header shorter than the trusted chain, the socket
 * address is used.
 */
export function clientIp(
  forwardedFor: string | undefined,
  socketAddress: string | undefined,
  trustedHops: number,
): string {
  const entries = (forwardedFor ?? "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
  if (trustedHops > 0 && entries.length >= trustedHops) {
    return entries[entries.length - trustedHops];
  }
  return socketAddress ?? "unknown";
}
