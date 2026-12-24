import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { guestsOf, headcount, isJoining } from "./replies.ts";
import { cleanReply, replyFailure } from "./rsvp.ts";

const components = new URL("../components/", import.meta.url);
const files = readdirSync(components).filter((name) => name.endsWith(".tsx"));

test("designs only send through the shared helper", () => {
  let designs = 0;
  for (const name of files) {
    const source = readFileSync(new URL(name, components), "utf8");
    assert.doesNotMatch(source, /onReply\s*(\?\.)?\(/, `${name} calls onReply itself`);
    if (!/onReply\?:/.test(source) || name === "InviteView.tsx") continue;
    designs += 1;
    assert.match(source, /useRsvp\(onReply\)/, `${name} does not use the shared helper`);
    assert.match(source, /<ReplyError text=\{failure\} \/>/, `${name} does not show a failed reply`);
    assert.doesNotMatch(source, /^\s*(void |await )?(deliver|wishPost\.deliver)\(/m, `${name} ignores whether the reply was saved`);
  }
  assert.ok(designs >= 45, `only found ${designs} designs`);
});

test("a reply carries counts and functions as fields", () => {
  assert.deepEqual(
    cleanReply({ name: " Asha ", note: " Joy ", attending: true, guests: 3, functions: ["Haldi", "Haldi", " "], details: "Dinner: Veg" }),
    { name: "Asha", note: "Joy", attending: true, guests: 3, functions: ["Haldi"], details: "Dinner: Veg" },
  );
  assert.deepEqual(cleanReply({ name: "A", note: "", attending: false, guests: 3, functions: ["Haldi"] }), { name: "A", note: "", attending: false });
  assert.deepEqual(cleanReply({ name: "A", note: "Hi", attending: true, kind: "wish" }), { name: "A", note: "Hi", attending: false, kind: "wish" });
});

test("failures say something a guest can act on", () => {
  assert.match(replyFailure(new TypeError("Failed to fetch")), /connection/);
  assert.equal(replyFailure(new Error("Too many replies.")), "Too many replies.");
  assert.match(replyFailure(new Error("Request failed.")), /try again/);
});

test("headcount uses saved guests, then the old note, then one", () => {
  const row = { attending: true, note: "", guests: null, functions: [] };
  assert.equal(guestsOf({ ...row, guests: 4, note: "2 guests" }), 4);
  assert.equal(guestsOf({ ...row, note: "Love · 3 guests · Haldi" }), 3);
  assert.equal(guestsOf({ ...row, note: "Guests: 5. Blessings" }), 5);
  assert.equal(guestsOf({ ...row, note: "See you" }), 1);
  assert.equal(guestsOf({ ...row, attending: false, note: "2 guests" }), 0);
  assert.equal(headcount([{ ...row, guests: 2 }, { ...row, guests: 2, kind: "wish" }]), 2);
  assert.equal(isJoining({ ...row, functions: ["Haldi"] }, "haldi"), true);
  assert.equal(isJoining({ ...row, functions: ["Haldi"], note: "Sangeet" }, "Sangeet"), false);
  assert.equal(isJoining({ ...row, note: "2 guests · Haldi" }, "Haldi"), true);
});
