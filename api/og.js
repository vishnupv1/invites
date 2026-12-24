import fs from "node:fs";
import path from "node:path";
import { inviteApiBase, renderInviteOgFromCode } from "../src/lib/invite-og-load.mjs";

function send(response, status, body, headers = {}) {
  response.statusCode = status;
  for (const [key, value] of Object.entries(headers)) response.setHeader(key, value);
  response.end(body);
}

async function readPublic(origin, filePath) {
  const local = path.join(process.cwd(), "public", filePath);
  if (fs.existsSync(local)) return fs.readFileSync(local);
  const response = await fetch(`${origin}/${filePath}`);
  if (!response.ok) throw new Error(`Missing ${filePath}`);
  return Buffer.from(await response.arrayBuffer());
}

export default async function handler(request, response) {
  const url = new URL(request.url, `https://${request.headers.host || "invitesready.com"}`);
  const code = String(url.searchParams.get("code") || "").trim();
  if (!code) {
    send(response, 400, "Missing invitation.", { "content-type": "text/plain; charset=utf-8" });
    return;
  }
  try {
    const origin = url.origin;
    const jpeg = await renderInviteOgFromCode({
      code,
      apiBase: inviteApiBase(false),
      readCover: (id) => readPublic(origin, `covers/${id}.webp`).catch(() => readPublic(origin, `covers/${id}.jpg`)),
      readFont: (file) => readPublic(origin, `og-fonts/${file}`),
    });
    if (!jpeg) {
      send(response, 404, "Invitation not found.", { "content-type": "text/plain; charset=utf-8" });
      return;
    }
    send(response, 200, jpeg, {
      "content-type": "image/jpeg",
      "cache-control": "public, max-age=300",
    });
  } catch {
    send(response, 500, "Could not make the share image.", { "content-type": "text/plain; charset=utf-8" });
  }
}
