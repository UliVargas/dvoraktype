// The only credential a visitor has: anything but a UUID is discarded

export const SESSION_COOKIE = "sessionId";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface SessionCookieOptions {
  path: string;
  // Seconds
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

export function getSessionId(cookies: CookieJar): string | undefined {
  const value = cookies.get(SESSION_COOKIE);
  return value && isValidSessionId(value) ? value : undefined;
}

// Always set again, so cookies from before the flags existed get them too
export function ensureSessionId(cookies: CookieJar, secure: boolean): string {
  const sessionId = getSessionId(cookies) ?? crypto.randomUUID();
  cookies.set(SESSION_COOKIE, sessionId, sessionCookieOptions(secure));
  return sessionId;
}

// On a first visit the layout and page loads run in parallel: without this, each
// one would mint its own id and create a user.
export function ensureRequestSessionId(
  event: { cookies: CookieJar; locals: { sessionId?: string } },
  secure: boolean,
): string {
  event.locals.sessionId ??= ensureSessionId(event.cookies, secure);
  return event.locals.sessionId;
}
