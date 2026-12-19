import assert from "node:assert/strict";
import test from "node:test";

const queue = [];
function fbq() {
  queue.push(arguments);
}
fbq.queue = queue;
fbq.loaded = true;
fbq.version = "2.0";
fbq.push = fbq;

globalThis.localStorage = {
  getItem() {
    return null;
  },
  setItem() {},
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
  location: { href: "http://127.0.0.1:5173/", search: "" },
  dataLayer: [],
  fbq,
};

const analytics = await import("./analytics.ts");

function metaNamed(name) {
  return queue.map((entry) => Array.from(entry)).filter((entry) => entry[0] === "track" && (!name || entry[1] === name));
}

test("the HTML pixel page view is not sent again on first load", () => {
  analytics.trackPageView("/", "InvitesReady");
  assert.equal(metaNamed("PageView").length, 0);
  analytics.trackPageView("/browse", "Templates | InvitesReady");
  assert.equal(metaNamed("PageView").length, 1);
});
