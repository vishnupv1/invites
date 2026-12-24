import assert from "node:assert/strict";
import test from "node:test";
import middleware from "../../middleware.js";

const page = '<html><head><title>Site</title><meta name="description" content="old" /></head><body>app</body></html>';

async function open(api, app = () => new Response(page)) {
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => (String(url).endsWith("/app.html") ? app(init) : api(init));
  try {
    return await middleware(new Request("https://invitesready.com/i/abcd1234"));
  } finally {
    globalThis.fetch = real;
  }
}

const hang = (init) => new Promise((_, reject) => init.signal.addEventListener("abort", () => reject(init.signal.reason)));

async function plainPage(response) {
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /<body>app<\/body>/);
  assert.match(html, /<meta name="robots" content="noindex, nofollow" \/>/);
  assert.equal(response.headers.get("cache-control"), "no-store");
}

test("the page still opens when the API fails, answers 404 or 500, or sends something odd", async () => {
  await plainPage(await open(() => { throw new TypeError("down"); }));
  await plainPage(await open(() => new Response('{"error":"Invitation not found."}', { status: 404 })));
  await plainPage(await open(() => new Response("oops", { status: 500 })));
  await plainPage(await open(() => new Response("<html>")));
});

test("a hanging API holds the page for about two seconds, not longer", async () => {
  const start = Date.now();
  const awake = setInterval(() => {}, 100);
  await plainPage(await open(hang)).finally(() => clearInterval(awake));
  assert.ok(Date.now() - start < 3500);
});

test("without the page itself the request falls through", async () => {
  const response = await open(() => Response.json({ fields: { names: "A" } }), () => { throw new Error("down"); });
  assert.equal(response.headers.get("x-middleware-next"), "1");
});

test("names with replacement patterns are shown as written", async () => {
  const names = "Tom $& Ann $' $` $1 $$";
  const html = await (await open(() => Response.json({ fields: { names, venue: "Hall $&" } }))).text();
  const shown = "Tom $&amp; Ann $&#39; $` $1 $$ | InvitesReady";
  assert.ok(html.includes(`<title>${shown}</title>`));
  assert.ok(html.includes(`<meta property="og:title" content="${shown}" />`));
  assert.ok(html.includes('<meta name="description" content="Hall $&amp;" />'));
  assert.equal(html.match(/<body>/g).length, 1);
});
