import { next } from "@vercel/functions";
import { inviteShareCopy } from "./src/lib/invite-og-copy.mjs";

const API = "https://invites-be.vercel.app";
const SITE = "https://invitesready.com";
const LIMIT = 2000;

export const config = {
  matcher: ["/template/:path*", "/i/:path*"],
};

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]
  ));
}

function setMeta(html, attribute, name, content) {
  const pattern = new RegExp(`<meta[^>]+${attribute}="${name}"[^>]*>`, "i");
  const tag = `<meta ${attribute}="${name}" content="${escapeHtml(content)}" />`;
  // A function, because a name such as "A $& B" is a pattern to replace() when it is given as text.
  if (pattern.test(html)) return html.replace(pattern, () => tag);
  return html.replace("</head>", () => `${tag}</head>`);
}

/** The invitation for the link preview, or null when the API has no such invitation, is down, or is too slow. */
async function loadInvite(code) {
  try {
    const response = await fetch(`${API}/api/invites/${encodeURIComponent(code)}`, { signal: AbortSignal.timeout(LIMIT) });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

async function loadPage(origin) {
  try {
    const response = await fetch(`${origin}/app.html`, { signal: AbortSignal.timeout(LIMIT) });
    return response.ok ? await response.text() : "";
  } catch {
    return "";
  }
}

async function inviteHtml(request, code) {
  const origin = new URL(request.url).origin;
  const [invite, page] = await Promise.all([loadInvite(code), loadPage(origin)]);
  if (!page) return next();
  let html = page;
  if (!invite?.fields) {
    html = setMeta(html, "name", "robots", "noindex, nofollow");
    return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
  }
  const copy = inviteShareCopy(invite);
  const url = `${SITE}/i/${encodeURIComponent(code)}`;
  const image = `${origin}/og/i/${encodeURIComponent(code)}.jpg`;
  html = html.replace(/<title>[^<]*<\/title>/i, () => `<title>${escapeHtml(copy.title)}</title>`);
  html = setMeta(html, "name", "description", copy.description);
  html = setMeta(html, "name", "robots", "noindex, nofollow");
  html = setMeta(html, "property", "og:title", copy.title);
  html = setMeta(html, "property", "og:description", copy.description);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "property", "og:image", image);
  html = setMeta(html, "property", "og:image:width", "1200");
  html = setMeta(html, "property", "og:image:height", "630");
  html = setMeta(html, "property", "og:image:alt", copy.names);
  html = setMeta(html, "name", "twitter:title", copy.title);
  html = setMeta(html, "name", "twitter:description", copy.description);
  html = setMeta(html, "name", "twitter:image", image);
  html = setMeta(html, "name", "twitter:image:alt", copy.names);
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=60",
    },
  });
}

export default async function middleware(request) {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/template/") && url.searchParams.has("event")) {
    url.searchParams.delete("event");
    return Response.redirect(url, 301);
  }
  const invite = url.pathname.match(/^\/i\/([^/]+)$/);
  if (invite) return inviteHtml(request, invite[1]);
  return next();
}
