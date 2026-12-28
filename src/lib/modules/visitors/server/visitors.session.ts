// ===================================================================
// Anonymous session cookie.
// The session id is the only credential a visitor has, so it is
// httpOnly, never sent cross-site on POSTs, and must be a UUID we
// issued: anything else is discarded instead of stored as a user id.
// ===================================================================

export const SESSION_COOKIE = "sessionId";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface SessionCookieOptions {
  path: string;
  /** Seconds */
  maxAge: number;
  httpOnly: boolean;
  sameSite: "lax";
  secure: boolean;
}

// The subset of the framework's cookie API this module needs
interface CookieJar {
  get(name: string): string | undefined;
  set(name: string, value: string, options: SessionCookieOptions): void;
}

export function isValidSessionId(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export function sessionCookieOptions(secure: boolean): SessionCookieOptions {
  return {
    path: "/",
    maxAge: 365 * 24 * 60 * 60,
    httpOnly: true,
    sameSite: "lax",
    secure,
  };
}

/** The current session id, or undefined when missing or malformed. */
export function getSessionId(cookies: CookieJar): string | undefined {
  const value = cookies.get(SESSION_COOKIE);
  return value && isValidSessionId(value) ? value : undefined;
}

/**
 * Returns the session id, issuing a new one when needed. The cookie is
 * always re-set so sessions created before the flags existed get them too.
 */
export function ensureSessionId(cookies: CookieJar, secure: boolean): string {
  const sessionId = getSessionId(cookies) ?? crypto.randomUUID();
  cookies.set(SESSION_COOKIE, sessionId, sessionCookieOptions(secure));
  return sessionId;
}

/**
 * Like ensureSessionId, but once per request: on a first visit the layout and
 * page loads run in parallel, and each would otherwise mint its own id and
 * create a user row for it. The first caller keeps the id in the request's
 * locals; the others reuse it.
 */
export function ensureRequestSessionId(
  event: { cookies: CookieJar; locals: { sessionId?: string } },
  secure: boolean,
): string {
  event.locals.sessionId ??= ensureSessionId(event.cookies, secure);
  return event.locals.sessionId;
}
