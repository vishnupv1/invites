import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const { headers } = JSON.parse(readFileSync(new URL("../../vercel.json", import.meta.url), "utf8"));

function stored(path) {
  const values = headers
    .filter((rule) => new RegExp(`^${rule.source}$`).test(path))
    .flatMap((rule) => rule.headers)
    .filter((header) => header.key === "Cache-Control")
    .map((header) => header.value);
  assert.ok(values.length < 2, `${path} matches two storage rules`);
  return values[0] ?? "";
}

test("files with a hashed name are kept for a year, and pictures and songs for a week", () => {
  assert.match(stored("/assets/index-DFF8rKMs.js"), /max-age=31536000, immutable/);
  for (const path of ["/bali/beach.webp", "/covers/inside/bali.webp", "/music/indian-hindi.mp3", "/og/home.jpg", "/favicon-v2.ico"]) {
    assert.match(stored(path), /max-age=604800, stale-while-revalidate/);
    assert.doesNotMatch(stored(path), /immutable/);
  }
});

test("pages, invitations and their share pictures are always checked again", () => {
  for (const path of ["/", "/browse", "/i/abcd1234", "/og/i/abcd1234.jpg", "/app.html", "/embed/bali", "/robots.txt", "/sitemap.xml"]) {
    assert.equal(stored(path), "");
  }
});
