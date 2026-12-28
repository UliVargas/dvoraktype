// A database that stops responding would hang the probe, hence the limit
export async function isHealthy(
  ping: () => Promise<unknown>,
  { timeoutMs = 2000 }: { timeoutMs?: number } = {},
): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error("health check timed out")),
      timeoutMs,
    );
  });
  try {
    await Promise.race([ping(), timeout]);
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
