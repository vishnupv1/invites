import assert from "node:assert/strict";
import test from "node:test";
import { loadChunk, mayReload } from "./load-chunk.ts";
import { isNotFound, openWithRetries } from "./open-invite.ts";

const notFound = Object.assign(new Error("Invitation not found."), { status: 404 });
const never = new AbortController().signal;

test("an invitation opens once the API answers again", async () => {
  let tries = 0;
  const open = async () => { tries += 1; if (tries < 3) throw new TypeError("Failed to fetch"); return "invite"; };
  assert.equal(await openWithRetries(open, never, [1, 1, 1]), "invite");
  assert.equal(tries, 3);
});

test("a real not found is final, and other failures are not called not found", async () => {
  let tries = 0;
  await assert.rejects(openWithRetries(async () => { tries += 1; throw notFound; }, never, [1, 1]), notFound);
  assert.equal(tries, 1);
  assert.equal(isNotFound(notFound), true);
  assert.equal(isNotFound(Object.assign(new Error("Request failed."), { status: 404 })), false);
  tries = 0;
  await assert.rejects(openWithRetries(async () => { tries += 1; throw new Error("Request failed."); }, never, [1, 1]));
  assert.equal(tries, 3);
});

test("a request that hangs is stopped and tried again", async () => {
  let tries = 0;
  const open = (signal) => { tries += 1; return tries > 1 ? Promise.resolve("invite") : new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("slow")))); };
  assert.equal(await openWithRetries(open, never, [1], 20), "invite");
});

test("a page reloads for a missing file once, not for ever, and not while offline", () => {
  const data = new Map();
  const store = { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  assert.equal(mayReload(store, 1e6, false), false);
  assert.equal(mayReload(store, 1e6, true), true);
  assert.equal(mayReload(store, 1e6 + 5000, true), false);
  assert.equal(mayReload({ getItem: () => { throw new Error("blocked"); }, setItem() {} }, 1e6, true), false);
});

test("a download that fails once is tried again", async () => {
  let tries = 0;
  assert.equal(await loadChunk(async () => { tries += 1; if (tries === 1) throw new Error("lost"); return 7; }), 7);
});
