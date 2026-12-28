// With a list in these headers SvelteKit answers 400 to every page. Without a proxy
// it assumes https, and rejects the forms of a page opened over plain http.
export function normalizeForwardedOrigin(
  headers: Record<string, string | string[] | undefined>,
): void {
  for (const name of ["x-forwarded-proto", "x-forwarded-host"]) {
    const value = headers[name];
    if (typeof value === "string") headers[name] = value.split(",")[0].trim();
  }
  headers["x-forwarded-proto"] ||= "http";
}

// Never 0 by mistake: every client would share the edge's address and one quota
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

// Each trusted proxy appends the address it saw, so the client's is `trustedHops`
// from the end: anything before it may have been sent by the client itself.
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
