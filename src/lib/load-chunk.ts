const RELOADED = "invitesready.reloaded-at";
const AGAIN_AFTER = 60_000;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** True once a minute at most, so a page that still cannot load does not reload for ever. */
export function mayReload(store: Pick<Storage, "getItem" | "setItem">, now: number, online: boolean) {
  if (!online) return false;
  try {
    if (now - Number(store.getItem(RELOADED) || 0) < AGAIN_AFTER) return false;
    store.setItem(RELOADED, String(now));
    return store.getItem(RELOADED) === String(now);
  } catch {
    return false;
  }
}

/** Loads a part of the site. After a new version goes live the old file can be gone, and one reload fetches the new one. */
export async function loadChunk<T>(load: () => Promise<T>): Promise<T> {
  try {
    return await load();
  } catch {
    await wait(700);
  }
  try {
    return await load();
  } catch (error) {
    let reload = false;
    try {
      reload = mayReload(window.sessionStorage, Date.now(), navigator.onLine);
    } catch {
      /* The browser blocks storage, so a reload could repeat. Show the message instead. */
    }
    if (!reload) throw error;
    window.location.reload();
    return new Promise<T>(() => undefined);
  }
}
