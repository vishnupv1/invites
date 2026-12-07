import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import type { InviteFields } from "../types";
import { assetUrl } from "../api";
import { packOf, type ProgrammeItem } from "../data/custom";
import { useFonts } from "../lib/fonts";
import { madeWithHref } from "../lib/share";
import { InstagramLink } from "./InstagramLink";
import "./better-together.css";

const ART = "/better-together";
const SAMPLES = [`${ART}/photo-1.webp`, `${ART}/photo-2.webp`, `${ART}/photo-3.webp`];

type DayEvent = { title: string; time: string; detail: string; place: string };
type Reply = { name: string; note: string; attending: boolean };

function coupleOf(names: string) {
  const [left, right] = names.split(/\s*&\s*/);
  return { left: (left || names).trim(), right: (right || "").trim() };
}

function dated(iso: string) {
  const date = new Date(`${iso}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function dotted(iso: string) {
  const date = dated(iso);
  if (!date) return "";
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }).replaceAll("/", " · ");
}

function dayTitle(iso: string) {
  const date = dated(iso);
  if (!date) return "";
  return date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
}

function replyBy(iso: string) {
  const date = dated(iso);
  if (!date) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function withBreaks(value: string) {
  return value.split("\n").map((line, index) => (
    <span key={`${line}-${index}`}>
      {index ? <br /> : null}
      {line}
    </span>
  ));
}

function clock(value: string) {
  if (!value) return "";
  if (/[ap]m/i.test(value)) return value.trim();
  const match = value.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return value;
  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

function hoursOf(label: string) {
  const match = label.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
  if (!match) return { h: 14, m: 0 };
  let h = Number(match[1]);
  const m = Number(match[2] || 0);
  const ap = match[3]?.toLowerCase();
  if (ap === "pm" && h < 12) h += 12;
  if (ap === "am" && h === 12) h = 0;
  return { h, m };
}

function at(iso: string, label: string) {
  if (!iso) return null;
  const { h, m } = hoursOf(label);
  const value = new Date(`${iso}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`);
  return Number.isNaN(value.getTime()) ? null : value;
}

function buildEvents(fields: InviteFields, programme: ProgrammeItem[]): DayEvent[] {
  const rows = programme.length
    ? programme
    : [
        { time: clock(fields.time), title: "Wedding celebration", kick: "Join us for our celebration", text: fields.venue },
        { time: clock(fields.receptionTime), title: "Dinner & dancing", kick: "Dinner, speeches and dancing", text: fields.receptionVenue },
      ];
  return rows
    .filter((item) => item.title || item.time || item.text)
    .map((item, index) => {
      const dinner = /dinner|danc/i.test(item.title);
      const ceremony = index === 0 || /ceremony|celebration/i.test(item.title);
      const place = dinner
        ? [fields.receptionVenue, fields.receptionAddress].filter(Boolean).join(", ") || item.text
        : ceremony && index === 0
          ? [fields.venue, fields.address].filter(Boolean).join(", ") || item.text
          : item.text;
      const time = dinner && fields.receptionTime
        ? clock(fields.receptionTime)
        : ceremony && index === 0 && fields.time
          ? clock(fields.time)
          : item.time;
      return { title: item.title, time, detail: item.kick || "", place };
    });
}

function downloadCalendar(item: DayEvent, iso: string, names: string) {
  const start = at(iso, item.time);
  if (!start) return;
  const hours = /dinner|danc/i.test(item.title) ? 5 : /gather|drink/i.test(item.title) ? 2 : 1;
  const end = new Date(start.getTime() + hours * 60 * 60 * 1000);
  const stamp = (value: Date) => value.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (value: string) => value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  const data = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//InvitesReady//Better Together//EN",
    "BEGIN:VEVENT",
    `UID:${item.title}-${stamp(start)}@invitesready.com`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(`${item.title} — ${names}`)}`,
    `LOCATION:${esc(item.place)}`,
    `DESCRIPTION:${esc(item.detail)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([data], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${item.title.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "") || "wedding"}.ics`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const HEART_INK = [
  "M8.7 6.6Q10.5 6.2 12.2 5.9 M6.3 7.6Q7.8 7.1 9.4 6.7 M7.5 7.6Q8.7 7.4 10.2 7.0 M8.7 7.6Q10.2 6.9 11.7 6.2 M9.8 7.6Q11.2 7.4 12.7 7.2 M11.0 7.6Q12.4 7.3 13.8 6.8 M19.0 7.6Q20.6 6.9 22.0 5.9 M20.1 7.6Q21.9 7.1 23.9 6.7 M21.3 7.6Q23.1 7.5 24.9 7.1 M22.4 7.6Q24.1 7.0 26.0 6.6 M6.3 8.7Q7.8 8.2 9.4 8.0 M7.5 8.7Q9.0 8.3 10.7 8.2 M8.7 8.7Q10.0 7.9 11.2 7.2 M9.8 8.7Q11.1 8.0 12.6 7.0 M11.0 8.7Q12.5 7.9 13.9 7.1 M12.1 8.7Q13.6 8.4 15.3 8.2 M17.9 8.7Q19.1 8.1 20.5 7.4 M19.0 8.7Q20.3 8.1 21.4 7.4 M20.1 8.7Q21.8 8.5 23.3 8.2 M21.3 8.7Q23.0 8.2 24.8 7.9 M22.4 8.7Q24.2 8.0 25.8 7.0 M5.2 9.8Q6.8 9.4 8.6 8.7 M6.3 9.8Q7.9 9.6 9.1 9.3 M7.5 9.8Q8.9 9.3 10.1 9.0 M8.7 9.8Q10.2 9.4 12.1 9.2 M9.8 9.8Q11.5 9.4 13.0 8.8 M11.0 9.8Q12.3 9.0 13.4 8.5 M12.1 9.8Q13.6 9.5 14.9 9.2 M16.7 9.8Q18.5 9.4 20.3 9.1 M17.9 9.8Q19.1 9.0 20.2 8.3 M19.0 9.8Q20.6 9.4 22.4 9.1 M20.1 9.8Q21.6 9.4 23.4 8.9 M21.3 9.8Q22.7 9.4 24.0 9.1 M22.4 9.8Q23.9 9.4 25.4 9.0 M23.6 9.8Q24.9 9.6 26.4 9.3 M5.2 10.8Q6.7 10.4 7.9 10.1 M6.3 10.8Q8.0 10.1 9.7 9.3 M7.5 10.8Q9.1 9.8 10.8 9.1 M8.7 10.8Q10.1 10.4 11.6 9.7 M9.8 10.8Q11.0 10.5 12.4 10.1 M11.0 10.8Q12.6 10.1 14.3 9.6 M12.1 10.8Q13.7 10.1 15.4 9.2 M13.3 10.8Q15.0 10.6 16.7 10.3 M15.6 10.8Q17.3 10.2 19.1 9.5 M16.7 10.8Q18.4 10.3 20.0 10.0 M17.9 10.8Q19.4 10.3 20.9 10.1 M19.0 10.8Q20.3 10.0 21.5 9.4 M20.1 10.8Q21.7 10.5 23.2 10.2 M21.3 10.8Q22.6 10.5 24.0 10.0 M22.4 10.8Q23.9 10.0 25.5 9.2 M23.6 10.8Q24.9 10.2 25.9 9.4 M5.2 11.9Q6.8 11.4 8.3 10.8",
  "M6.3 11.9Q8.1 11.4 10.1 10.9 M7.5 11.9Q9.3 11.4 11.0 10.9 M8.7 11.9Q10.4 11.1 12.1 10.3 M9.8 11.9Q11.5 11.4 13.3 11.2 M11.0 11.9Q12.7 11.2 14.1 10.4 M12.1 11.9Q13.7 11.2 15.0 10.6 M13.3 11.9Q14.4 11.3 15.8 10.8 M15.6 11.9Q17.4 11.0 19.1 10.3 M16.7 11.9Q18.5 11.0 20.1 9.9 M17.9 11.9Q19.2 11.3 20.8 10.9 M19.0 11.9Q20.8 11.1 22.4 10.2 M20.1 11.9Q21.4 11.3 22.8 10.4 M21.3 11.9Q23.0 11.0 24.5 10.2 M22.4 11.9Q23.9 11.5 25.4 11.4 M23.6 11.9Q24.7 11.1 26.0 10.5 M5.2 12.9Q7.0 12.5 8.6 11.9 M6.3 12.9Q8.1 12.6 9.8 12.2 M7.5 12.9Q9.1 12.4 10.7 12.0 M8.7 12.9Q10.1 12.5 11.9 12.2 M9.8 12.9Q11.2 12.6 12.7 12.3 M11.0 12.9Q12.4 12.6 14.0 12.3 M12.1 12.9Q13.6 12.0 15.3 11.0 M13.3 12.9Q14.6 12.3 15.8 11.5 M14.4 12.9Q15.9 12.2 17.4 11.4 M15.6 12.9Q17.3 12.1 18.8 11.2 M16.7 12.9Q18.5 12.6 20.5 12.2 M17.9 12.9Q19.4 12.6 21.2 12.2 M19.0 12.9Q20.6 12.7 22.0 12.3 M20.1 12.9Q21.5 12.4 22.8 12.1 M21.3 12.9Q23.0 12.6 24.7 12.2 M22.4 12.9Q24.0 12.5 25.4 12.0 M23.6 12.9Q25.5 12.6 27.3 12.2 M5.2 14.0Q6.7 13.1 8.3 12.2 M6.3 14.0Q7.7 13.4 9.2 13.0 M7.5 14.0Q9.4 13.4 11.2 13.1 M8.7 14.0Q10.5 13.5 12.3 13.4 M9.8 14.0Q11.5 13.5 13.2 13.2 M11.0 14.0Q12.3 13.5 13.6 13.3 M12.1 14.0Q13.9 13.3 15.6 12.5 M13.3 14.0Q14.7 13.2 16.1 12.6 M14.4 14.0Q16.3 13.3 18.0 12.5 M15.6 14.0Q17.2 13.3 18.8 12.5 M16.7 14.0Q17.9 13.5 19.4 12.9 M17.9 14.0Q19.4 13.7 20.8 13.4 M19.0 14.0Q20.7 13.4 22.5 12.9 M20.1 14.0Q21.5 13.2 23.1 12.5 M21.3 14.0Q22.9 13.2 24.7 12.3 M22.4 14.0Q24.0 12.9 25.8 12.0 M23.6 14.0Q25.4 13.2 27.0 12.2 M5.2 15.0Q6.6 14.9 8.1 14.6 M6.3 15.0Q8.0 14.1 9.7 13.1 M7.5 15.0Q9.2 14.5 11.1 13.9",
  "M8.7 15.0Q10.1 14.2 11.8 13.4 M9.8 15.0Q11.0 14.3 12.4 13.6 M11.0 15.0Q12.8 14.2 14.5 13.4 M12.1 15.0Q13.5 14.9 15.0 14.6 M13.3 15.0Q15.1 14.6 16.7 14.4 M14.4 15.0Q16.2 14.8 17.9 14.3 M15.6 15.0Q16.7 14.3 18.1 13.6 M16.7 15.0Q18.2 14.5 19.9 13.9 M17.9 15.0Q19.5 14.5 21.4 14.2 M19.0 15.0Q20.4 14.3 21.7 13.7 M20.1 15.0Q21.6 14.6 23.1 14.1 M21.3 15.0Q22.7 14.9 24.2 14.5 M22.4 15.0Q23.6 14.5 24.9 13.8 M23.6 15.0Q25.4 14.4 27.3 14.0 M6.3 16.1Q7.7 15.3 9.3 14.8 M7.5 16.1Q9.2 15.5 11.0 15.2 M8.7 16.1Q10.3 15.3 11.7 14.6 M9.8 16.1Q11.3 15.8 13.1 15.5 M11.0 16.1Q12.6 15.4 14.2 15.0 M12.1 16.1Q13.7 15.3 15.5 14.7 M13.3 16.1Q14.6 15.3 16.0 14.7 M14.4 16.1Q15.7 15.7 17.2 15.2 M15.6 16.1Q17.5 15.4 19.2 14.8 M16.7 16.1Q18.2 15.3 19.8 14.7 M17.9 16.1Q19.3 15.7 20.7 15.5 M19.0 16.1Q20.8 15.6 22.3 15.4 M20.1 16.1Q21.7 15.7 23.4 15.2 M21.3 16.1Q22.8 15.8 24.0 15.5 M22.4 16.1Q24.0 15.4 25.6 15.0 M6.3 17.1Q7.7 16.4 9.3 15.8 M7.5 17.1Q9.2 16.7 11.1 16.3 M8.7 17.1Q10.2 16.3 11.4 15.5 M9.8 17.1Q11.8 16.6 13.6 16.3 M11.0 17.1Q13.0 16.6 14.7 16.4 M12.1 17.1Q13.4 16.3 14.7 15.5 M13.3 17.1Q14.8 16.3 16.3 15.4 M14.4 17.1Q16.0 16.4 17.6 16.0 M15.6 17.1Q16.8 16.6 18.2 16.1 M16.7 17.1Q18.1 16.5 19.5 15.8 M17.9 17.1Q19.2 16.4 20.9 15.4 M19.0 17.1Q20.6 16.2 22.2 15.4 M20.1 17.1Q21.7 16.5 23.0 15.8 M21.3 17.1Q22.8 16.5 24.1 16.1 M22.4 17.1Q24.1 16.5 25.7 15.9 M7.5 18.2Q8.8 17.5 10.3 16.9 M8.7 18.2Q10.1 17.4 11.5 16.8 M9.8 18.2Q11.5 17.9 13.4 17.4 M11.0 18.2Q12.3 17.4 13.4 16.9 M12.1 18.2Q13.5 17.2 15.3 16.2 M13.3 18.2Q14.6 17.8 16.1 17.2 M14.4 18.2Q15.8 17.6 17.2 17.0 M15.6 18.2Q16.9 17.5 18.1 17.0",
  "M16.7 18.2Q18.0 17.5 19.0 16.8 M17.9 18.2Q19.6 17.7 21.1 17.3 M19.0 18.2Q20.5 17.4 22.2 16.7 M20.1 18.2Q21.8 17.8 23.4 17.3 M21.3 18.2Q22.9 17.4 24.6 16.8 M7.5 19.2Q9.1 18.6 11.0 17.8 M8.7 19.2Q10.6 18.9 12.5 18.4 M9.8 19.2Q11.6 18.6 13.1 17.9 M11.0 19.2Q12.7 18.6 14.6 18.1 M12.1 19.2Q13.8 18.3 15.3 17.3 M13.3 19.2Q14.6 18.6 15.9 17.9 M14.4 19.2Q15.8 18.6 17.3 17.9 M15.6 19.2Q17.0 18.4 18.8 17.4 M16.7 19.2Q18.4 18.8 19.9 18.4 M17.9 19.2Q19.2 18.5 20.6 17.7 M19.0 19.2Q20.8 18.7 22.3 18.1 M20.1 19.2Q22.2 18.8 23.9 18.3 M21.3 19.2Q22.9 18.6 24.3 17.9 M9.8 20.3Q11.6 19.8 13.4 19.4 M11.0 20.3Q12.1 19.6 13.3 18.9 M12.1 20.3Q13.6 19.7 14.9 19.4 M13.3 20.3Q14.5 19.7 16.0 19.4 M14.4 20.3Q15.7 19.9 17.3 19.6 M15.6 20.3Q17.1 19.6 18.7 18.9 M16.7 20.3Q18.3 19.9 19.8 19.7 M17.9 20.3Q19.2 19.6 20.4 19.0 M19.0 20.3Q20.8 19.7 22.6 19.3 M20.1 20.3Q21.6 19.4 23.1 18.8 M9.8 21.3Q11.3 20.8 12.6 20.3 M11.0 21.3Q12.3 20.6 13.7 19.6 M12.1 21.3Q13.9 20.4 15.6 19.7 M13.3 21.3Q15.2 20.9 17.0 20.4 M14.4 21.3Q16.0 20.7 17.5 20.0 M15.6 21.3Q17.2 20.3 18.9 19.6 M16.7 21.3Q18.0 20.6 19.2 20.1 M17.9 21.3Q19.4 20.9 20.7 20.3 M19.0 21.3Q20.7 20.4 22.3 19.6 M11.0 22.4Q12.6 21.7 14.0 21.0 M12.1 22.4Q13.9 21.6 15.6 20.8 M13.3 22.4Q14.8 21.9 16.4 21.6 M14.4 22.4Q16.2 21.9 17.9 21.3 M15.6 22.4Q17.2 21.7 18.6 21.2 M16.7 22.4Q18.3 21.7 19.8 21.0 M17.9 22.4Q19.2 21.5 20.8 20.8 M12.1 23.4Q13.5 22.8 15.0 22.2 M13.3 23.4Q14.6 23.0 15.9 22.3 M14.4 23.4Q16.3 23.0 17.9 22.5 M15.6 23.4Q17.1 22.7 18.9 22.0 M16.7 23.4Q18.2 22.7 19.7 21.8"
];

function Chapter() {
  const clip = useId().replace(/:/g, "");
  return (
    <div className="bt-chapter" aria-hidden="true">
      <svg viewBox="0 0 390 24" preserveAspectRatio="none">
        <path className="bt-wave" pathLength="1" d="M0 12Q25 2 50 12T100 12T150 12" />
        <path className="bt-wave" pathLength="1" d="M390 12Q365 2 340 12Q315 22 290 12Q265 2 240 12" />
      </svg>
      <svg className="bt-chapter-heart" viewBox="0 0 32 28">
        <defs>
          <clipPath id={clip}>
            <path d="M16 25.5C4 17 3 10 8 6.2C11 4.2 14.4 7 16 11C17.6 7 21 4.2 24 6.2C29 10 28 17 16 25.5Z" />
          </clipPath>
        </defs>
        <path className="bt-heart-edge" pathLength="1" d="M16 25.5C4 17 3 10 8 6.2C11 4.2 14.4 7 16 11C17.6 7 21 4.2 24 6.2C29 10 28 17 16 25.5Z" />
        <g clipPath={`url(#${clip})`}>
          {HEART_INK.map((d) => (
            <path key={d} className="bt-heart-ink" pathLength="1" d={d} />
          ))}
        </g>
      </svg>
    </div>
  );
}

function Divider({ mark = "♡" }: { mark?: string }) {
  return <div className="bt-divider" aria-hidden="true">{mark}</div>;
}

function Names({ left, right }: { left: string; right: string }) {
  return (
    <p className="bt-names">
      {left}
      {right ? <> <span className="bt-red">&amp;</span> {right}</> : null}
    </p>
  );
}

function Pair({ scene, ms, ratio, className, label }: { scene: string; ms: string; ratio: string; className?: string; label: string }) {
  return (
    <div className={`bt-pair ${className ?? ""}`} data-ms={ms} style={{ "--ratio": ratio } as CSSProperties}>
      <img src={`${ART}/${scene}-01.webp`} alt={label} />
      <img src={`${ART}/${scene}-02.webp`} alt="" aria-hidden="true" />
    </div>
  );
}

export function BetterTogetherInvite({
  fields,
  onReply,
  quiet = false,
}: {
  fields: InviteFields;
  onReply?: (reply: Reply) => void | Promise<unknown>;
  quiet?: boolean;
}) {
  useFonts("Lavishly Yours", "Allison", "Cormorant Garamond");
  const couple = coupleOf(fields.names || "Alex & Sam");
  const names = [couple.left, couple.right].filter(Boolean).join(" & ");
  const headline = fields.title.trim() || "We're getting\nmarried!";
  const note = fields.message.trim() || "Two people. One journey.";
  const hosts = fields.hosts.trim() || "Together with the people we love";
  const when = dotted(fields.date);
  const pack = useMemo(() => packOf("bettertogether", fields.lines), [fields.lines]);
  const events = useMemo(() => buildEvents(fields, pack.programme ?? []), [fields, pack]);
  const story = (pack.story ?? []).map((item) => item.text.trim()).filter(Boolean);
  const beats = story.length
    ? story
    : [
        "It started with a simple hello, and became a lifetime of love.",
        "From coffee dates to little adventures, every moment brought us closer. Now, we can't wait to begin our greatest adventure yet — together.",
        "And now, a new chapter begins.",
      ];
  const dressLine = fields.dress.trim() || "Dress to celebrate, and make yourself comfortable.";
  const uploaded = (fields.photos ?? []).map((item) => (item ? assetUrl(item) : "")).filter(Boolean);
  const photos = (uploaded.length ? uploaded : SAMPLES).slice(0, 3);
  const samples = !uploaded.length;
  const deadline = fields.rsvpBy ? replyBy(fields.rsvpBy) : "";
  const eventKey = events.map((item) => item.title).join("\n");

  const scrollRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const photoRef = useRef<HTMLDialogElement>(null);
  const [paused, setPaused] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [now, setNow] = useState(() => Date.now());
  const [opened, setOpened] = useState(false);
  const [riding, setRiding] = useState(false);
  const [answer, setAnswer] = useState<"accept" | "decline" | "">("");
  const [guest, setGuest] = useState("");
  const [guests, setGuests] = useState(1);
  const [checksFrom, setChecksFrom] = useState(eventKey);
  const [checks, setChecks] = useState<Record<string, boolean>>(() => Object.fromEntries(eventKey.split("\n").filter(Boolean).map((title) => [title, true])));
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [photo, setPhoto] = useState(0);

  const target = new Date(`${fields.date || "2027-11-20"}T${fields.time || "14:00"}:00`).getTime();
  const left = Math.max(0, Math.floor(((Number.isNaN(target) ? now : target) - now) / 1000));
  const count = [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];

  if (checksFrom !== eventKey) {
    setChecksFrom(eventKey);
    setChecks(Object.fromEntries(eventKey.split("\n").filter(Boolean).map((title) => [title, true])));
  }

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setPaused(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const pairs = [...root.querySelectorAll<HTMLElement>(".bt-pair")];
    for (const el of pairs) {
      if (paused) el.classList.remove("is-alt");
      const img = el.querySelector("img");
      const apply = () => {
        if (img?.naturalWidth) el.style.setProperty("--ratio", `${img.naturalWidth} / ${img.naturalHeight}`);
      };
      if (img?.complete) apply();
      else img?.addEventListener("load", apply, { once: true });
    }
    const seen = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        el.dataset.active = String(entry.isIntersecting);
        if (!entry.isIntersecting) el.classList.remove("is-alt");
      }
    }, { root, threshold: 0.15 });
    for (const el of pairs) seen.observe(el);
    const reveal = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-seen");
        reveal.unobserve(entry.target);
      }
    }, { root, threshold: 0.13 });
    for (const el of root.querySelectorAll(".bt-reveal")) reveal.observe(el);
    const id = window.setInterval(() => {
      if (pausedRef.current || document.hidden) return;
      const time = performance.now();
      for (const el of pairs) {
        if (el.dataset.active !== "true") continue;
        const last = el.querySelector("img:last-of-type");
        if (last instanceof HTMLImageElement && (!last.complete || !last.naturalWidth)) continue;
        const times = (el.dataset.ms || "400").split(",").map(Number);
        const ms = el.classList.contains("is-alt") ? times[1] || times[0] : times[0];
        if (time - Number(el.dataset.last || 0) >= ms) {
          el.classList.toggle("is-alt");
          el.dataset.last = String(time);
        }
      }
    }, 25);
    return () => {
      seen.disconnect();
      reveal.disconnect();
      window.clearInterval(id);
    };
  }, [paused, opened]);

  function scrollToInvitation() {
    const root = scrollRef.current;
    const next = root?.querySelector<HTMLElement>("#bt-invitation");
    if (!root || !next) return;
    root.scrollTop += next.getBoundingClientRect().top - root.getBoundingClientRect().top;
  }

  function join() {
    if (opened) {
      scrollToInvitation();
      return;
    }
    setRiding(true);
    window.setTimeout(() => {
      setOpened(true);
      setRiding(false);
    }, paused ? 0 : 550);
  }

  function showPhoto(index: number) {
    setPhoto((index + photos.length) % photos.length);
    photoRef.current?.showModal();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const name = guest.trim();
    if (!answer) {
      setError("Please choose whether you will attend.");
      return;
    }
    if (!name) {
      setError("Please enter your name.");
      return;
    }
    const joining = events.filter((item) => checks[item.title]);
    if (answer === "accept" && events.length && !joining.length) {
      setError("Please choose at least one event.");
      return;
    }
    setBusy(true);
    setError("");
    const extra = answer === "accept"
      ? [`Guests: ${guests}`, `Joining: ${joining.map((item) => item.title).join(", ")}`].join("\n")
      : "";
    const noteText = [message.trim(), extra].filter(Boolean).join("\n");
    try {
      await onReply?.({ name, note: noteText, attending: answer === "accept" });
    } catch {
      setError("Could not send your reply. Please try again.");
      setBusy(false);
      return;
    }
    setBusy(false);
    setSent(true);
  }

  return (
    <div className={`bt${opened ? " is-open" : ""}${riding ? " is-riding" : ""}${paused ? " is-paused" : ""}${quiet ? " is-quiet" : ""}`}>
      <div className="bt-scroll" ref={scrollRef}>
        <div className="bt-paper">
          <section className="bt-section bt-hero" id="bt-cover">
            <div className="bt-hero-art">
              <Pair scene="cycling" ms="280" ratio="1050 / 700" className="bt-cycling" label="Couple riding a tandem bicycle" />
              <img className="bt-arrival" src={`${ART}/invitation.webp`} alt="Couple beside a calendar marked with a heart" />
            </div>
            <div className="bt-copy">
              <p className="bt-eyebrow">Better together</p>
              <h1 className="bt-script">{withBreaks(headline)}</h1>
              <Names left={couple.left} right={couple.right} />
              {when ? <p className="bt-eyebrow">{when}</p> : null}
              <Divider />
              <p><em>{note}</em></p>
              <button className="bt-button is-primary" type="button" onClick={join}>{opened ? "Scroll" : "Join our journey"}</button>
            </div>
          </section>

          {opened ? (
            <>
              <section className="bt-section" id="bt-invitation">
                <Chapter />
                <Pair scene="bench" ms="800,500" ratio="1050 / 700" className="bt-reveal" label="Couple sharing a quiet moment on a bench" />
                <div className="bt-card bt-reveal">
                  <p className="bt-eyebrow">{hosts}</p>
                  <p>Join us as we celebrate our marriage</p>
                  <Names left={couple.left} right={couple.right} />
                  <Divider />
                  {when ? <p className="bt-eyebrow">{when}</p> : null}
                </div>
              </section>

              <section className="bt-section" id="bt-countdown">
                <Chapter />
                <Pair scene="waiting" ms="420" ratio="1050 / 700" className="bt-waiting bt-reveal" label="Couple beside a ringing alarm clock" />
                <div className="bt-copy bt-reveal">
                  <h2 className="bt-script">Counting the moments</h2>
                  <p className="bt-eyebrow">Left until the wedding</p>
                  <div className="bt-count" aria-label="Time until wedding">
                    {["Days", "Hours", "Minutes", "Seconds"].map((unit, index) => (
                      <div key={unit}>
                        <b>{String(count[index]).padStart(2, "0")}</b>
                        <small>{unit.toUpperCase()}</small>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="bt-section" id="bt-schedule">
                <Chapter />
                <Pair scene="map" ms="800,700" ratio="1050 / 700" className="bt-reveal" label="Couple holding a travel map" />
                <h2 className="bt-script bt-reveal">Meet us there</h2>
                {fields.date ? <p className="bt-eyebrow">{dayTitle(fields.date)}</p> : null}
                <div className="bt-timeline">
                  {events.map((item) => {
                    const maps = item.place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.place)}` : "";
                    return (
                      <article className="bt-event bt-reveal" key={`${item.time}-${item.title}`}>
                        {item.time ? <time>{item.time}</time> : null}
                        <h3>{item.title}</h3>
                        <p>
                          {item.detail ? <>{item.detail}<br /></> : null}
                          {item.place ? <strong>{item.place}</strong> : null}
                        </p>
                        <div className="bt-actions">
                          {maps ? <a className="bt-button" target="_blank" rel="noopener noreferrer" href={maps}>⌖ Map</a> : null}
                          <button className="bt-button" type="button" onClick={() => downloadCalendar(item, fields.date, names)}>Add to calendar</button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>

              <section className="bt-section" id="bt-story">
                <Chapter />
                <Pair scene="coffee" ms="900,800" ratio="1050 / 700" className="bt-reveal" label="Couple on a coffee date" />
                <div className="bt-copy bt-reveal">
                  <h2 className="bt-script">How it all began</h2>
                  <Divider />
                  {beats.map((text, index) => (
                    <p key={text}>{index === 0 || index === beats.length - 1 ? <em>{text}</em> : text}</p>
                  ))}
                </div>
              </section>

              <section className="bt-section" id="bt-dress">
                <Chapter />
                <h2 className="bt-script bt-reveal">Come as you are</h2>
                <Divider />
                <p>{dressLine}</p>
                <img className="bt-wide bt-reveal" src={`${ART}/dress-code.webp`} alt="Sage blazer, terracotta dress and beige trousers" />
                <div className="bt-swatches" aria-label="Suggested colours">
                  <i style={{ background: "#82947c" }} />
                  <i style={{ background: "#c47860" }} />
                  <i style={{ background: "#e5c5aa" }} />
                  <i style={{ background: "#f7f2e9" }} />
                </div>
                <p className="bt-hint">Optional palette · Wear whatever feels like you.</p>
              </section>

              <section className="bt-section" id="bt-gallery">
                <Chapter />
                <div className="bt-camera bt-reveal">
                  <Pair scene="memories" ms="800,700" ratio="1050 / 700" label="Couple taking a photo" />
                  <span className="bt-flash" aria-hidden="true" />
                </div>
                <p className="bt-eyebrow">Little moments</p>
                <h2 className="bt-script bt-reveal">Little moments, big memories</h2>
                <Divider />
                <div className="bt-fan bt-reveal">
                  {photos.map((src, index) => (
                    <button className="bt-pol" type="button" key={src} onClick={() => showPhoto(index)}>
                      <img src={src} alt="" />
                    </button>
                  ))}
                </div>
                {samples ? <p className="bt-hint">Sample gallery photographs · replace with your own.</p> : null}
              </section>

              <section className="bt-section" id="bt-rsvp">
                <Chapter />
                <Pair scene="rsvp" ms="700,400" ratio="1050 / 700" className="bt-reveal" label="Couple launching a paper airplane" />
                <h2 className="bt-script">Send us a little love</h2>
                {deadline ? <p className="bt-eyebrow">By {deadline}</p> : null}
                <p><em>We would love to celebrate with you.</em></p>
                <div className="bt-letter bt-reveal">
                  <span className="bt-stamp" aria-hidden="true">♥</span>
                  <h3>Dear {names},</h3>
                  {sent ? (
                    <div className="bt-confirm">
                      <div className="bt-heart">{answer === "accept" ? "♥" : "♡"}</div>
                      <h3>{answer === "accept" ? "Accept with pleasure" : "Decline with regret"}</h3>
                      <p>{answer === "accept" ? `Thank you, ${guest.trim()}. We cannot wait to see you.` : `Thank you, ${guest.trim()}. You will be missed.`}</p>
                      <button className="bt-button" type="button" onClick={() => setSent(false)}>Change your reply</button>
                    </div>
                  ) : (
                    <form onSubmit={submit}>
                      <p>Will you be attending?</p>
                      <div className="bt-choices" role="group" aria-label="Attendance">
                        <button type="button" className={answer === "accept" ? "bt-choice is-on" : "bt-choice"} aria-pressed={answer === "accept"} onClick={() => setAnswer("accept")}>
                          <span>♡</span>
                          Accept with pleasure
                        </button>
                        <button type="button" className={answer === "decline" ? "bt-choice is-on" : "bt-choice"} aria-pressed={answer === "decline"} onClick={() => setAnswer("decline")}>
                          <span>×</span>
                          Decline with regret
                        </button>
                      </div>
                      <label className="bt-field">
                        Full name
                        <input value={guest} onChange={(event) => setGuest(event.target.value)} autoComplete="name" maxLength={120} placeholder="Your name" required />
                      </label>
                      {answer !== "decline" ? (
                        <>
                          <div className="bt-guestline">
                            <label htmlFor="bt-guests">How many of you?</label>
                            <div className="bt-stepper">
                              <button type="button" aria-label="Remove guest" disabled={guests === 1} onClick={() => setGuests((value) => Math.max(1, value - 1))}>−</button>
                              <output id="bt-guests">{guests}</output>
                              <button type="button" aria-label="Add guest" disabled={guests === 10} onClick={() => setGuests((value) => Math.min(10, value + 1))}>+</button>
                            </div>
                          </div>
                          <fieldset className="bt-events">
                            <legend>Which events will you join?</legend>
                            {events.map((item) => (
                              <label key={item.title}>
                                <input
                                  type="checkbox"
                                  checked={checks[item.title] !== false}
                                  onChange={(event) => setChecks((current) => ({ ...current, [item.title]: event.target.checked }))}
                                />
                                {item.title}
                              </label>
                            ))}
                          </fieldset>
                        </>
                      ) : null}
                      <label className="bt-field">
                        A note for the couple (optional)
                        <textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1000} rows={3} />
                      </label>
                      <p className="bt-error" role="alert">{error}</p>
                      <button className="bt-button is-primary" type="submit" disabled={busy}>{busy ? "Sending…" : "Send reply"}</button>
                    </form>
                  )}
                </div>
              </section>

              <section className="bt-section" id="bt-thanks">
                <Chapter />
                <Pair scene="farewell" ms="320" ratio="1050 / 700" className="bt-reveal" label="Couple walking away hand in hand" />
                <h2 className="bt-script">See you at our forever</h2>
                <Names left={couple.left} right={couple.right} />
                {when ? <p className="bt-eyebrow">{when}</p> : null}
                <Divider mark="♥" />
                <p>We can't wait to celebrate with you.</p>
                <a className="bt-eyebrow bt-made" href={madeWithHref("bettertogether")}>Made with InvitesReady</a>
                <InstagramLink />
              </section>
            </>
          ) : null}
        </div>
      </div>
      <dialog className="bt-lightbox" ref={photoRef} onClick={(event) => { if (event.target === photoRef.current) photoRef.current?.close(); }}>
        {photos[photo] ? <img src={photos[photo]} alt="" /> : null}
        <div>
          <button type="button" onClick={() => setPhoto((index) => (index - 1 + photos.length) % photos.length)}>Previous</button>
          <button type="button" onClick={() => setPhoto((index) => (index + 1) % photos.length)}>Next</button>
          <button type="button" onClick={() => photoRef.current?.close()}>Close</button>
        </div>
      </dialog>
    </div>
  );
}
