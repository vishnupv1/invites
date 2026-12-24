import assert from "node:assert/strict";
import test from "node:test";
import { draftDecision, sameDraft } from "./draft-choice.ts";
import { splitFields } from "./hidden-fields.ts";

const draft = { names: "A & B", dress: "Silk", message: "Come", audio: "/music/a.mp3", photos: ["/media/1", ""], receptionTime: "19:00", receptionVenue: "Hall", receptionAddress: "Road" };

test("a section that is off leaves the public fields and keeps its content", () => {
  const off = new Set(["dress", "gallery", "music", "message", "reception"]);
  const { shown, hidden } = splitFields(draft, (id) => !off.has(id));
  assert.deepEqual(shown, { names: "A & B", dress: "", message: "", audio: "", photos: [], receptionTime: "", receptionVenue: "", receptionAddress: "" });
  assert.deepEqual({ ...shown, ...hidden }, draft);
  assert.deepEqual(splitFields(draft, () => true), { shown: draft, hidden: {} });
});

test("two drafts are the same whatever order or empty values they were saved with", () => {
  assert.equal(sameDraft({ fields: { names: "A", dress: "", photos: [] } }, { fields: { photos: ["", ""], names: "A" }, editor: { hidden: {} } }), true);
  assert.equal(sameDraft({ fields: { photos: ["", "x"] } }, { fields: { photos: ["x"] } }), false);
  assert.equal(sameDraft({ fields: { names: "A" } }, { fields: { names: "A" }, editor: { hidden: { dress: "Silk" } } }), false);
});

test("only a real difference asks the host", () => {
  const sample = { fields: { names: "Sample" } };
  const saved = { fields: { names: "Saved" } };
  assert.equal(draftDecision(saved, saved, [sample]), "saved");
  assert.equal(draftDecision(sample, saved, [sample]), "saved");
  assert.equal(draftDecision({ fields: { names: "Mine" } }, saved, [sample]), "ask");
});
