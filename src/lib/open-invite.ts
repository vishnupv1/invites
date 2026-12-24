const DELAYS = [1000, 2500, 5000];
const LIMIT = 10_000;

/** Only the API saying so means the invitation does not exist. A gateway error or a lost connection does not. */
export function isNotFound(error: unknown) {
  return error instanceof Error && (error as Error & { status?: number }).status === 404 && error.message === "Invitation not found.";
}

function pause(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => { clearTimeout(timer); resolve(); }, { once: true });
  });
}

/** Tries a few times before giving up, and never waits on one slow answer for longer than the limit. */
export async function openWithRetries<T>(open: (signal: AbortSignal) => Promise<T>, stop: AbortSignal, delays = DELAYS, limit = LIMIT): Promise<T> {
  for (let tries = 0; ; tries += 1) {
    const slow = new AbortController();
    const timer = setTimeout(() => slow.abort(), limit);
    const cancel = () => slow.abort();
    stop.addEventListener("abort", cancel, { once: true });
    try {
      return await open(slow.signal);
    } catch (error) {
      if (stop.aborted || isNotFound(error) || tries >= delays.length) throw error;
    } finally {
      clearTimeout(timer);
      stop.removeEventListener("abort", cancel);
    }
    await pause(delays[tries], stop);
    if (stop.aborted) throw new Error("Stopped.");
  }
}
