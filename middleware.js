import { next } from "@vercel/functions";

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

const OG_READY = new Set([
  "anna", "aurelia", "backwater", "bali", "baptism2", "beach", "bettertogether", "blockbuster", "bloom",
  "botanica", "celestial", "deepam", "estate", "firstdance", "forever", "gazal", "goa", "grandenvelope",
  "grandoor", "hansa", "hearth", "heavenly", "inland", "jasmine", "journal", "lace", "lotus", "lotusengage",
  "marble", "moonlit", "palace", "peacock", "peace", "peony", "pull", "raas", "redthread", "rose", "sage",
  "satinbow", "secretgarden", "shaadi", "starryfairytale", "templebells", "thiruvizha", "villa", "vivah",
  "weddingride",
]);

function photoUrl(fields, templateId) {
  const photo = Array.isArray(fields?.photos) ? fields.photos.find((item) => typeof item === "string" && item.trim()) : "";
  if (photo && /^https?:\/\//.test(photo)) return photo;
  if (photo && photo.startsWith("/")) return `${API}${photo}`;
  if (OG_READY.has(templateId)) return `${SITE}/og/${templateId}.jpg`;
  return `${SITE}/og/home.jpg`;
}

function inviteCopy(invite) {
  const fields = invite.fields ?? {};
  const names = String(fields.names || invite.names || "You're invited").trim();
  const date = String(fields.date || "").trim();
  const venue = String(fields.venue || "").trim();
  const parsed = date ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T00:00:00` : date) : null;
  const when = parsed && !Number.isNaN(parsed.getTime())
    ? parsed.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : date;
  const title = `${names} | InvitesReady`;
  const description = invite.templateId === "christmas"
    ? String(fields.message || fields.title || "Open the Christmas wish.").trim()
    : [when, venue].filter(Boolean).join(" · ") || "Open the invitation and reply on the page.";
  return { title, description, image: photoUrl(fields, invite.templateId), names };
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
  const copy = inviteCopy(invite);
  const url = `${SITE}/i/${encodeURIComponent(code)}`;
  html = html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(copy.title)}</title>`);
  html = setMeta(html, "name", "description", copy.description);
  html = setMeta(html, "name", "robots", "noindex, nofollow");
  html = setMeta(html, "property", "og:title", copy.title);
  html = setMeta(html, "property", "og:description", copy.description);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "property", "og:image", copy.image);
  html = setMeta(html, "property", "og:image:alt", copy.names);
  html = setMeta(html, "name", "twitter:title", copy.title);
  html = setMeta(html, "name", "twitter:description", copy.description);
  html = setMeta(html, "name", "twitter:image", copy.image);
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
