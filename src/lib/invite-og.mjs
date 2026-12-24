import React from "react";
import satori from "satori";
import sharp from "sharp";
import { Resvg } from "@resvg/resvg-js";
import { inviteShareCopy } from "./invite-og-copy.mjs";

export { coverId, formatInviteDate, inviteShareCopy } from "./invite-og-copy.mjs";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;
const COVER_WIDTH = 500;

const EVENT_KICKER = {
  marriage: "WEDDING INVITATION",
  reception: "RECEPTION INVITATION",
  birthday: "BIRTHDAY INVITATION",
  anniversary: "ANNIVERSARY INVITATION",
  engagement: "ENGAGEMENT INVITATION",
  baptism: "BAPTISM INVITATION",
  housewarming: "HOUSEWARMING",
  christmas: "CHRISTMAS WISH",
};

const TEMPLATE_KICKER = {
  gazal: "NIKAH INVITATION",
  shaadi: "SHAADI INVITATION",
  thiruvizha: "WEDDING INVITATION",
};

function hex([r, g, b]) {
  return `#${[r, g, b].map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0")).join("")}`;
}

function luminance([r, g, b]) {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function mix(a, b, amount) {
  return a.map((n, i) => n + (b[i] - n) * amount);
}

function nameLines(names) {
  if (names.includes(",")) return [names];
  const match = names.match(/^(.+?)\s+(?:&|and)\s+(.+)$/i);
  if (!match) return [names];
  return [match[1].trim(), match[2].trim()];
}

function kickerFor(invite) {
  const templateId = String(invite?.templateId || "");
  if (TEMPLATE_KICKER[templateId]) return TEMPLATE_KICKER[templateId];
  const event = String(invite?.fields?.event || "");
  return EVENT_KICKER[event] || "YOU'RE INVITED";
}

function detailLine(invite) {
  const fields = invite?.fields ?? {};
  const event = String(fields.event || "");
  if (event === "birthday" && String(fields.detail || "").trim()) {
    const age = String(fields.detail).trim();
    if (/^\d{1,3}$/.test(age)) return `${String(fields.names || "").trim()} turns ${age}`;
  }
  if (event === "christmas" || invite?.templateId === "christmas" || invite?.templateId === "cabin" || invite?.templateId === "giftroom") {
    return String(fields.title || "Merry Christmas").trim();
  }
  return "";
}

function scriptFont(text) {
  if (/[\u0D00-\u0D7F]/.test(text)) return "Malayalam";
  if (/[\u0B80-\u0BFF]/.test(text)) return "Tamil";
  return "Inter";
}

async function paletteFromCover(coverBuffer) {
  if (!coverBuffer) {
    return { bg: "#12352C", ink: "#F6F1E6", accent: "#C6A15A", muted: "#D5CBB8", line: "#C6A15A" };
  }
  const image = sharp(coverBuffer).rotate();
  const meta = await image.metadata();
  const width = meta.width || 1;
  const height = meta.height || 1;
  const corner = Math.max(8, Math.round(Math.min(width, height) * 0.12));
  const patches = await Promise.all([
    sharp(coverBuffer).extract({ left: 0, top: 0, width: Math.min(corner, width), height: Math.min(corner, height) }).resize(1, 1).removeAlpha().raw().toBuffer(),
    sharp(coverBuffer).extract({ left: Math.max(0, width - corner), top: 0, width: Math.min(corner, width), height: Math.min(corner, height) }).resize(1, 1).removeAlpha().raw().toBuffer(),
    sharp(coverBuffer).extract({ left: 0, top: Math.max(0, height - corner), width: Math.min(corner, width), height: Math.min(corner, height) }).resize(1, 1).removeAlpha().raw().toBuffer(),
    sharp(coverBuffer).extract({ left: Math.max(0, width - corner), top: Math.max(0, height - corner), width: Math.min(corner, width), height: Math.min(corner, height) }).resize(1, 1).removeAlpha().raw().toBuffer(),
  ]);
  let bgRgb = patches.reduce((sum, patch) => [sum[0] + patch[0], sum[1] + patch[1], sum[2] + patch[2]], [0, 0, 0]).map((n) => n / 4);
  const { data } = await sharp(coverBuffer).resize(36, 36, { fit: "cover" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let accentRgb = bgRgb;
  let best = -1;
  for (let i = 0; i < data.length; i += 3) {
    const px = [data[i], data[i + 1], data[i + 2]];
    const max = Math.max(...px);
    const min = Math.min(...px);
    const sat = max === 0 ? 0 : (max - min) / max;
    const light = luminance(px);
    if (sat > best && light > 28 && light < 220) {
      best = sat;
      accentRgb = px;
    }
  }
  let light = luminance(bgRgb) > 148;
  if (luminance(bgRgb) > 96 && luminance(bgRgb) <= 148) {
    bgRgb = mix(bgRgb, [18, 22, 20], 0.42);
    light = false;
  }
  if (light) {
    if (luminance(accentRgb) > 132) accentRgb = mix(accentRgb, [72, 28, 28], 0.58);
  } else if (luminance(accentRgb) < 168) {
    accentRgb = mix(accentRgb, [245, 230, 190], 0.7);
  }
  const mutedRgb = light ? mix(bgRgb, [62, 52, 46], 0.62) : mix(bgRgb, [246, 241, 230], 0.74);
  return {
    bg: hex(bgRgb),
    ink: light ? "#3E342E" : "#F6F1E6",
    accent: hex(accentRgb),
    muted: hex(mutedRgb),
    line: hex(accentRgb),
  };
}

function cardElement({ coverSrc, palette, kicker, lines, date, venue, extra, fontFamily }) {
  const stacked = lines.length > 1;
  const longest = Math.max(...lines.map((line) => line.length), extra.length);
  const nameSize = longest > 22 ? 40 : longest > 16 ? 48 : 56;
  const text = [
    React.createElement("div", { style: { display: "flex", fontSize: 18, letterSpacing: 3.4, color: palette.accent, fontWeight: 600 } }, kicker),
    React.createElement("div", { style: { display: "flex", height: 22 } }),
    React.createElement("div", { style: { display: "flex", fontSize: nameSize, lineHeight: 1.08, fontWeight: 600, color: palette.ink } }, lines[0]),
  ];
  if (stacked) {
    text.push(React.createElement("div", { style: { display: "flex", fontSize: 28, color: palette.accent, marginTop: 4, marginBottom: 4 } }, "&"));
    text.push(React.createElement("div", { style: { display: "flex", fontSize: nameSize, lineHeight: 1.08, fontWeight: 600, color: palette.ink } }, lines[1]));
  }
  if (extra) {
    text.push(React.createElement("div", { style: { display: "flex", height: 18 } }));
    text.push(React.createElement("div", { style: { display: "flex", fontSize: 24, color: palette.ink } }, extra));
  }
  if (date || venue) text.push(React.createElement("div", { style: { display: "flex", height: 26 } }));
  if (date) text.push(React.createElement("div", { style: { display: "flex", fontSize: 24, color: palette.ink } }, date));
  if (venue) text.push(React.createElement("div", { style: { display: "flex", fontSize: 22, color: palette.muted, marginTop: 8 } }, venue));
  text.push(React.createElement("div", { style: { display: "flex", height: 34 } }));
  text.push(React.createElement("div", { style: { display: "flex", fontSize: 16, letterSpacing: 2.4, color: palette.muted } }, "INVITESREADY"));

  const children = [];
  if (coverSrc) {
    children.push(React.createElement("img", {
      src: coverSrc,
      width: COVER_WIDTH,
      height: OG_HEIGHT,
      style: { objectFit: "cover" },
    }));
  }
  children.push(React.createElement(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 56px",
        width: coverSrc ? OG_WIDTH - COVER_WIDTH : OG_WIDTH,
        height: "100%",
        borderLeft: coverSrc ? `8px solid ${palette.line}` : "none",
      },
    },
    text,
  ));

  return React.createElement(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        background: palette.bg,
        color: palette.ink,
        fontFamily,
      },
    },
    children,
  );
}

export async function renderInviteOg({ invite, coverBuffer, fonts }) {
  const copy = inviteShareCopy(invite);
  const palette = await paletteFromCover(coverBuffer);
  let coverSrc = "";
  if (coverBuffer) {
    const jpeg = await sharp(coverBuffer).rotate().resize(COVER_WIDTH, OG_HEIGHT, { fit: "cover", position: "centre" }).jpeg({ quality: 86 }).toBuffer();
    coverSrc = `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  }
  const extra = detailLine(invite);
  const lines = extra && invite?.fields?.event === "birthday" ? [extra] : nameLines(copy.names);
  const fontFamily = scriptFont([copy.names, copy.venue, extra, kickerFor(invite)].join(" "));
  const svg = await satori(cardElement({
    coverSrc,
    palette,
    kicker: kickerFor(invite),
    lines,
    date: copy.when,
    venue: copy.venue,
    extra: extra && invite?.fields?.event !== "birthday" ? extra : "",
    fontFamily,
  }), { width: OG_WIDTH, height: OG_HEIGHT, fonts });
  const png = new Resvg(svg).render().asPng();
  return sharp(png).jpeg({ quality: 86 }).toBuffer();
}

export function ogFontFiles() {
  return [
    { name: "Inter", file: "inter-400.woff", weight: 400 },
    { name: "Inter", file: "inter-600.woff", weight: 600 },
    { name: "Malayalam", file: "malayalam-400.woff", weight: 400 },
    { name: "Malayalam", file: "malayalam-600.woff", weight: 600 },
    { name: "Malayalam", file: "malayalam-latin-400.woff", weight: 400 },
    { name: "Malayalam", file: "malayalam-latin-600.woff", weight: 600 },
    { name: "Tamil", file: "tamil-400.woff", weight: 400 },
    { name: "Tamil", file: "tamil-600.woff", weight: 600 },
    { name: "Tamil", file: "tamil-latin-400.woff", weight: 400 },
    { name: "Tamil", file: "tamil-latin-600.woff", weight: 600 },
  ];
}
