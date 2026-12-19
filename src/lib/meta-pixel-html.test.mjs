import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const html = fs.readFileSync(path.join(import.meta.dirname, "../../index.html"), "utf8");

test("index.html loads the Meta pixel and skips team page views", () => {
  assert.match(html, /fbq\('init', '1134319392613426'\)/);
  assert.match(html, /fbq\('track', 'PageView'\)/);
  assert.match(html, /connect\.facebook\.net\/en_US\/fbevents\.js/);
  assert.match(html, /invitesready\.internal/);
  assert.match(html, /team'\) === '1'/);
  assert.doesNotMatch(html, /1442611751093042/);
});
