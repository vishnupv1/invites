import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import test from "node:test";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const files = (folder) => readdirSync(new URL(folder, root)).map((name) => `${folder}${name}`);
const catalog = read("src/data/templates.ts");
const ids = [...new Set([...catalog.matchAll(/^ {4}id: "([a-z0-9]+)"/gm)].map((match) => match[1]))].filter((id) => id !== "baptism");

test("no design uses a picture over 400 KB, and every picture it names exists", () => {
  const heavy = [];
  const lost = [];
  let seen = 0;
  for (const path of [...files("src/components/"), ...files("src/components/shell/"), ...files("src/pages/"), "src/index.css"].filter((name) => /\.(tsx|css)$/.test(name))) {
    const source = read(path);
    const art = /const ART = "([^"]+)"/.exec(source)?.[1] ?? "";
    for (const [, name] of source.replaceAll("${ART}", art).matchAll(/["'`(](\/[\w/-]+\.(?:webp|png|jpe?g))/g)) {
      seen += 1;
      const file = new URL(`public${name}`, root);
      if (!existsSync(file)) lost.push(`${path} ${name}`);
      else if (statSync(file).size > 400_000) heavy.push(`${path} ${name}`);
    }
  }
  assert.ok(seen > 300, `only ${seen} pictures found`);
  assert.deepEqual(lost, []);
  assert.deepEqual(heavy, []);
});

test("every design has both stills for its card", () => {
  assert.ok(ids.length > 45);
  for (const id of ids) {
    assert.ok(existsSync(new URL(`public/covers/${id}.webp`, root)), `${id} has no cover`);
    if (id !== "cabin" && id !== "giftroom") assert.ok(existsSync(new URL(`public/covers/inside/${id}.webp`, root)), `${id} has no inside still`);
  }
});

test("a card starts still, and songs wait for a tap", () => {
  const card = read("src/components/shell/TemplateCardPreview.tsx");
  assert.match(card, /\[live, setLive\] = useState\(false\)/);
  assert.doesNotMatch(card, /setLive\(Boolean\(entry/);
  for (const path of files("src/components/").filter((name) => name.endsWith(".tsx"))) {
    for (const [tag] of read(path).matchAll(/<audio ref=[^\n]*/g)) {
      if (!/ controls /.test(tag)) assert.match(tag, /preload="none"/, path);
    }
  }
});
