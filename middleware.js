import { next } from "@vercel/functions";
import { inviteShareCopy } from "./src/lib/invite-og-copy.mjs";

const API = "https://invites-be.vercel.app";
const SITE = "https://invitesready.com";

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
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace("</head>", `${tag}</head>`);
}

async function inviteHtml(request, code) {
  const origin = new URL(request.url).origin;
  const [inviteResponse, pageResponse] = await Promise.all([
    fetch(`${API}/api/invites/${encodeURIComponent(code)}`),
    fetch(`${origin}/app.html`),
  ]);
  if (!pageResponse.ok) return next();
  let html = await pageResponse.text();
  if (!inviteResponse.ok) {
    html = setMeta(html, "name", "robots", "noindex, nofollow");
    return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
  }
  const invite = await inviteResponse.json();
  const copy = inviteShareCopy(invite);
  const url = `${SITE}/i/${encodeURIComponent(code)}`;
  const image = `${origin}/og/i/${encodeURIComponent(code)}.jpg`;
  html = html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(copy.title)}</title>`);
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
