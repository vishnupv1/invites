import assert from "node:assert/strict";
import test from "node:test";
import { inviteShareCopy } from "./invite-og-copy.mjs";

test("wedding share copy uses names, date, and venue", () => {
  const copy = inviteShareCopy({
    templateId: "redthread",
    fields: { event: "marriage", names: "Emma & James", date: "2027-11-18", venue: "St Oswald's Chapel" },
  });
  assert.equal(copy.title, "Emma & James | InvitesReady");
  assert.equal(copy.description, "18 November 2027 · St Oswald's Chapel");
});

test("christmas share copy uses the wish", () => {
  const copy = inviteShareCopy({
    templateId: "cabin",
    fields: { event: "christmas", names: "Meera", title: "Merry Christmas", message: "May your heart be light." },
  });
  assert.equal(copy.description, "May your heart be light.");
});
