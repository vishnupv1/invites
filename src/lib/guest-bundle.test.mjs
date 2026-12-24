import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { build } from "vite";

const components = new URL("../components/", import.meta.url);
const designs = readdirSync(components).filter((name) => /Invite\.tsx$/.test(name)).map((name) => name.slice(0, -4));

test("an invitation downloads its own design and nothing of the editor or another design", { timeout: 60_000 }, async () => {
  const output = [await build({ logLevel: "silent", build: { write: false, reportCompressedSize: false } })].flat().flatMap((item) => item.output);
  const chunks = new Map(output.filter((item) => item.type === "chunk").map((item) => [item.fileName, item]));
  const holds = (chunk, file) => chunk.moduleIds.some((id) => id.endsWith(file));
  const entry = [...chunks.values()].find((chunk) => chunk.isEntry);
  const page = [...chunks.values()].find((chunk) => holds(chunk, "/pages/InvitePage.tsx"));
  const reach = (...start) => {
    const seen = new Set();
    const visit = (chunk) => { if (!chunk || seen.has(chunk)) return; seen.add(chunk); chunk.imports.forEach((name) => visit(chunks.get(name))); };
    start.forEach(visit);
    return [...seen];
  };
  assert.ok(entry && page && designs.length > 45);
  const three = new Set(["GiftRoomInvite", "SantaCabinInvite"]);
  for (const design of designs) {
    const own = [...chunks.values()].find((chunk) => holds(chunk, `/components/${design}.tsx`));
    assert.ok(own?.isDynamicEntry, `${design} is not its own download`);
    const loaded = reach(entry, page, own);
    const ids = loaded.flatMap((chunk) => chunk.moduleIds);
    const others = designs.filter((name) => name !== design && ids.some((id) => id.endsWith(`/components/${name}.tsx`)));
    assert.deepEqual(others, [], `${design} also downloads other designs`);
    const pages = ids.filter((id) => /\/src\/pages\/(?!InvitePage)[^/]+\.tsx$/.test(id));
    assert.deepEqual(pages, [], `${design} also downloads other pages`);
    if (!three.has(design)) assert.ok(!ids.some((id) => id.includes("/node_modules/three/")), `${design} downloads three.js`);
  }
});

test("designs are only imported through designs.tsx", () => {
  for (const folder of ["../components/", "../pages/", "../components/shell/"]) {
    const at = new URL(folder, import.meta.url);
    for (const name of readdirSync(at).filter((file) => file.endsWith(".tsx") && file !== "designs.tsx")) {
      const source = readFileSync(new URL(name, at), "utf8");
      for (const design of designs) assert.doesNotMatch(source, new RegExp(`^import (?!type)[^;]*/${design}"`, "m"), `${name} imports ${design} directly`);
    }
  }
});
