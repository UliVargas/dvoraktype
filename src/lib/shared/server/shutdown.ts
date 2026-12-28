interface CloseBeforeExitDeps {
  close: () => Promise<unknown>;
  timeoutMs: number;
  exit: (code: number) => void;
  log: (message: string) => void;
}

// If it fails or takes longer than `timeoutMs`, exit with an error, don't hang
export function makeCloseBeforeExit({
  close,
  timeoutMs,
  exit,
  log,
}: CloseBeforeExitDeps) {
  return async () => {
    log("Shutting down");
    const timer = setTimeout(() => {
      log(`Shutdown took longer than ${timeoutMs} ms, forcing exit`);
      exit(1);
    }, timeoutMs);
    try {
      await close();
      exit(0);
    } catch (error) {
      log(
        `Shutdown failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      exit(1);
    } finally {
      clearTimeout(timer);
    }
  };
}
