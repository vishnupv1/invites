import fs from "node:fs";
import path from "node:path";
import { coverId } from "./invite-og-copy.mjs";
import { ogFontFiles, renderInviteOg } from "./invite-og.mjs";

const API = process.env.INVITES_API || process.env.VITE_API_URL || "https://invites-be.vercel.app";

export function inviteApiBase(local = false) {
  if (local) return "http://127.0.0.1:4010";
  return String(API).replace(/\/$/, "");
}

export async function loadOgFonts(readFile) {
  const fonts = [];
  for (const item of ogFontFiles()) {
    fonts.push({
      name: item.name,
      data: await readFile(item.file),
      weight: item.weight,
      style: "normal",
    });
  }
  return fonts;
}

export function localFontReader(root) {
  return async (file) => fs.readFileSync(path.join(root, "public/og-fonts", file));
}

export async function fetchInvite(code, apiBase) {
  const response = await fetch(`${apiBase}/api/invites/${encodeURIComponent(code)}`, { signal: AbortSignal.timeout(6000) });
  if (!response.ok) return null;
  return response.json();
}

export async function readCoverBuffer(templateId, readCover) {
  const id = coverId(templateId);
  if (!id) return null;
  try {
    return await readCover(id);
  } catch {
    return null;
  }
}

export async function renderInviteOgFromCode({ code, apiBase, readCover, readFont }) {
  const invite = await fetchInvite(code, apiBase);
  if (!invite) return null;
  const [coverBuffer, fonts] = await Promise.all([
    readCoverBuffer(invite.templateId, readCover),
    loadOgFonts(readFont),
  ]);
  return renderInviteOg({ invite, coverBuffer, fonts });
}
