import assert from "node:assert/strict";
import test from "node:test";

const stored = new Map();

globalThis.localStorage = {
  getItem(key) {
    return stored.has(key) ? stored.get(key) : null;
  },
  setItem(key, value) {
    stored.set(key, String(value));
  },
};
globalThis.document = {
  title: "",
  head: { appendChild() {} },
  createElement() {
    return {};
  },
  querySelector() {
    return null;
  },
};
globalThis.window = {
  location: { href: "http://127.0.0.1:5173/?team=1", search: "?team=1" },
  dataLayer: [],
};

const analytics = await import("./analytics.ts");

function metaNamed(name) {
  const queue = globalThis.window.fbq?.queue ?? [];
  return [...queue].map((entry) => Array.from(entry)).filter((entry) => entry[0] === "track" && (!name || entry[1] === name));
}

test("team visits skip Meta page views and paid purchase events", () => {
  analytics.trackPageView("/", "InvitesReady");
  analytics.trackPurchase({
    templateId: "shaadi",
    templateName: "Shaadi",
    value: 499,
    currency: "INR",
    transactionId: "pay_team",
    items: [{ item_id: "shaadi", item_name: "Shaadi", price: 499 }],
  });
  assert.equal(analytics.isInternalTraffic(), true);
  assert.equal(metaNamed("PageView").length, 0);
  assert.equal(metaNamed("Purchase").length, 0);
});
