export const SAVE_ERROR_MESSAGE =
  "No pudimos guardar tu resultado. Tu progreso de este intento no se registró.";

/** Sends a result; resolves to a message for the visitor when it wasn't saved. */
export async function saveResult(
  url: string,
  result: Record<string, unknown>,
  { timeoutMs = 10_000 }: { timeoutMs?: number } = {},
): Promise<string | undefined> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(result),
      signal: AbortSignal.timeout(timeoutMs),
      // The visitor may leave the page right after finishing
      keepalive: true,
    });
    return response.ok ? undefined : SAVE_ERROR_MESSAGE;
  } catch {
    return SAVE_ERROR_MESSAGE;
  }
}
