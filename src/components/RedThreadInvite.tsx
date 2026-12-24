import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import type { InviteFields } from "../types";
import { assetUrl } from "../api";
import { packOf, type ProgrammeItem } from "../data/custom";
import { useFonts } from "../lib/fonts";
import { madeWithHref } from "../lib/share";
import { InstagramLink } from "./InstagramLink";
import { useRsvp, type OnReply } from "../lib/rsvp";
import { ReplyError } from "./ReplyError";
import "./red-thread.css";

const ART = "/red-thread";
const SAMPLES = [`${ART}/photo-1.webp`, `${ART}/photo-2.webp`, `${ART}/photo-3.webp`];

type DayEvent = { title: string; time: string; detail: string; place: string };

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
  const lines = value.split("\n");
  return lines.map((line, index) => (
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

function laterThan(from: string, to: string) {
  const minutes = (value: string) => {
    const match = value.match(/(\d{1,2}):(\d{2})/);
    if (!match) return NaN;
    return Number(match[1]) * 60 + Number(match[2]);
  };
  const diff = minutes(to) - minutes(from);
  if (!Number.isFinite(diff) || diff <= 0) return "";
  const hours = Math.floor(diff / 60);
  const part = diff % 60 === 30 ? "½" : diff % 60 === 15 ? "¼" : diff % 60 === 45 ? "¾" : "";
  if (diff % 60 && !part) return diff < 60 ? `${diff} minutes later` : `${hours} h ${diff % 60} min later`;
  if (!hours) return `${part} hour later`;
  const amount = `${hours}${part}`;
  return `${amount} ${hours === 1 && !part ? "hour" : "hours"} later`;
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
        { time: clock(fields.time), title: "Ceremony", kick: "", text: fields.venue },
        { time: clock(fields.receptionTime), title: "Dinner & dancing", kick: "", text: fields.receptionVenue },
      ];
  return rows
    .filter((item) => item.title || item.time || item.text)
    .map((item) => {
      const ceremony = /ceremony/i.test(item.title);
      const dinner = /dinner|danc/i.test(item.title);
      const place = ceremony
        ? [fields.venue, fields.address].filter(Boolean).join(", ") || item.text
        : dinner
          ? [fields.receptionVenue, fields.receptionAddress].filter(Boolean).join(", ") || item.text
          : item.text;
      const time = ceremony && fields.time
        ? clock(fields.time)
        : dinner && fields.receptionTime
          ? clock(fields.receptionTime)
          : item.time;
      return { title: item.title, time, detail: item.kick || "", place };
    });
}

function downloadCalendar(item: DayEvent, iso: string, names: string) {
  const start = at(iso, item.time);
  if (!start) return;
  const hours = /dinner|danc/i.test(item.title) ? 5 : /drink/i.test(item.title) ? 2 : 1;
  const end = new Date(start.getTime() + hours * 60 * 60 * 1000);
  const stamp = (value: Date) => value.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (value: string) => value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  const data = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//InvitesReady//Red Thread//EN",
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

function Chapter() {
  return (
    <div className="rt-chapter" aria-hidden="true">
      <svg viewBox="0 0 390 24" preserveAspectRatio="none">
        <path className="rt-wave" pathLength="1" d="M0 12Q25 2 50 12T100 12T150 12" />
        <path className="rt-wave" pathLength="1" d="M390 12Q365 2 340 12Q315 22 290 12Q265 2 240 12" />
      </svg>
      <svg className="rt-chapter-heart" viewBox="0 0 32 28">
        <path className="rt-wave-fill" d="M16 26C3 17 2 10 7 6C10 4 14 7 16 11C18 7 22 4 25 6C30 10 29 17 16 26Z" />
        <path className="rt-wave-heart" pathLength="1" d="M16 26C3 17 2 10 7 6C10 4 14 7 16 11C18 7 22 4 25 6C30 10 29 17 16 26Z" />
      </svg>
    </div>
  );
}

function Divider({ mark = "♡" }: { mark?: string }) {
  return <div className="rt-divider" aria-hidden="true">{mark}</div>;
}

function Names({ left, right }: { left: string; right: string }) {
  return (
    <p className="rt-names">
      {left}
      {right ? <> <span className="rt-red">&amp;</span> {right}</> : null}
    </p>
  );
}

function Pair({ scene, ms, ratio, className, label }: { scene: string; ms: string; ratio: string; className?: string; label: string }) {
  return (
    <div className={`rt-pair ${className ?? ""}`} data-ms={ms} data-scene={scene} style={{ "--ratio": ratio } as CSSProperties}>
      <img src={`${ART}/${scene}-frame-01.webp`} alt={label} loading={scene === "opening" ? undefined : "lazy"} />
      <img src={`${ART}/${scene}-frame-02.webp`} alt="" aria-hidden="true" loading={scene === "opening" ? undefined : "lazy"} />
    </div>
  );
}

function Thread() {
  return (
    <svg className="rt-thread" width="270" height="38" viewBox="0 0 270 38" fill="none" stroke="#a3292b" strokeWidth="1.2" aria-hidden="true">
      <path pathLength="1" d="M0 20H50l6-4 5 4 9-17 7 32 8-15h48c-16-17-26-4 2 13 28-17 18-30 2-13h54l7-5 5 5 7-13 5 24 7-11h48" />
    </svg>
  );
}

export function RedThreadInvite({
  fields,
  onReply,
  quiet = false,
}: {
  fields: InviteFields;
  onReply?: OnReply;
  quiet?: boolean;
}) {
  useFonts("Cormorant Garamond", "Qwigley", "Babylonica", "Comforter Brush", "Devonshire", "Gwendolyn");
  const couple = coupleOf(fields.names || "Emma & James");
  const names = [couple.left, couple.right].filter(Boolean).join(" & ");
  const headline = fields.title.trim() || "We're getting married!";
  const note = fields.message.trim() || "We would love you to join us.";
  const hosts = fields.hosts.trim() || "Together with their families";
  const parents = fields.detail.trim();
  const when = dotted(fields.date);
  const pack = useMemo(() => packOf("redthread", fields.lines), [fields.lines]);
  const events = useMemo(
    () => buildEvents(fields, pack.programme ?? []),
    [fields, pack],
  );
  const story = (pack.story ?? []).map((item) => item.text.trim()).filter(Boolean);
  const beats = story.length
    ? story
    : [
        "We met on a rainy Saturday at a friend's allotment, both holding the wrong end of a hosepipe.",
        "Coffee turned into dinner, and dinner turned into seven years of long walks, burnt toast and far too many houseplants.",
        "Last spring, under the old apple tree where it all began, James asked and Emma said yes before he had finished the question. We would love you to celebrate with us.",
      ];
  const dressLine = fields.dress.trim() || "Elegant festive attire · Suits or smart formals";
  const [ladies, gentlemen = "Suits or smart formals"] = dressLine.split(/\s*·\s*/);
  const uploaded = (fields.photos ?? []).map((item) => (item ? assetUrl(item) : "")).filter(Boolean);
  const photos = (uploaded.length ? uploaded : SAMPLES).slice(0, 3);
  const samples = !uploaded.length;
  const deadline = fields.rsvpBy ? replyBy(fields.rsvpBy) : "";

  const scrollRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [now, setNow] = useState(() => Date.now());
  const [answer, setAnswer] = useState<"accept" | "decline" | "">("");
  const [name, setName] = useState("");
  const [guests, setGuests] = useState(2);
  const eventKey = events.map((item) => item.title).join("\n");
  const [menuFrom, setMenuFrom] = useState(eventKey);
  const [menu, setMenu] = useState<Record<string, number>>(() =>
    Object.fromEntries(eventKey.split("\n").filter(Boolean).map((title) => [title, 2])),
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { deliver, delivering: busy, failure } = useRsvp(onReply);
  const [sent, setSent] = useState(false);
  const [opened, setOpened] = useState(quiet);

  const target = new Date(`${fields.date || "2027-11-18"}T${fields.time || "14:00"}:00`).getTime();
  const left = Math.max(0, Math.floor(((Number.isNaN(target) ? now : target) - now) / 1000));
  const count = [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];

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
    const pairs = [...root.querySelectorAll<HTMLElement>(".rt-pair")];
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
    for (const el of root.querySelectorAll(".rt-reveal, .rt-chapter, .rt-thread")) reveal.observe(el);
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
  }, [paused]);

  function setParty(next: number) {
    const size = Math.max(1, Math.min(10, next));
    setGuests(size);
    setMenu(Object.fromEntries(events.map((item) => [item.title, size])));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!answer) {
      setError("Please choose whether you will attend.");
      return;
    }
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    const coming = events.filter((item) => (menu[item.title] ?? 0) > 0);
    if (answer === "accept" && events.length && !coming.length) {
      setError("Please choose at least one event.");
      return;
    }
    setError("");
    const counts = coming.map((item) => menu[item.title] ?? guests);
    const details = coming.map((item, index) => `${item.title}: ${counts[index]}`).join(", ");
    if (!(await deliver({ name, note: message, attending: answer === "accept", guests: counts.length ? Math.max(...counts) : guests, functions: coming.map((item) => item.title), details }))) return;
    setSent(true);
  }

  if (menuFrom !== eventKey) {
    setMenuFrom(eventKey);
    setMenu(Object.fromEntries(eventKey.split("\n").filter(Boolean).map((title) => [title, guests])));
  }

  return (
    <div className={`rt${opened ? " is-open" : ""}${paused ? " is-paused" : " is-motion"}${quiet ? " is-quiet" : ""}`}>
      <div className="rt-scroll" ref={scrollRef}>
        <div className="rt-paper">
          <section className={`rt-section rt-hero${opened ? " is-opened" : ""}`} id="rt-cover">
            <p className="rt-invited">You are invited</p>
            <Pair scene="opening" ms="280" ratio="1000 / 902" className="rt-opening" label="Bride playfully pulling the groom by his red tie" />
              <div className="rt-hero-fold">
              <div className="rt-copy">
                <div className="rt-cover-rest" aria-hidden={!opened}>
                  <p className="rt-eyebrow">Kindly join us</p>
                  <h1 className="rt-calligraphy">{withBreaks(headline)}</h1>
                </div>
                <div className="rt-gate">
                  <button className="rt-button is-primary" type="button" onClick={() => setOpened(true)}>Open invitation</button>
                </div>
                <Names left={couple.left} right={couple.right} />
                {when ? <p className="rt-eyebrow">{when}</p> : null}
                <div className="rt-cover-rest" aria-hidden={!opened}>
                  <Divider />
                  <p><em>{note}</em></p>
                </div>
              </div>
            </div>
          </section>

              <section className="rt-section" id="rt-invitation">
                <Chapter />
                <Pair scene="seated" ms="480" ratio="1000 / 770" className="rt-seated rt-reveal" label="Bride and groom seated together" />
                <div className="rt-card rt-reveal">
                  <p className="rt-eyebrow">{withBreaks(hosts)}</p>
                  {parents ? (
                    <p>
                      {parents}
                      <br />
                      <em className="rt-hint">parents of the bride</em>
                    </p>
                  ) : null}
                  <p><em>request the pleasure of your company<br />at the marriage of their daughter</em></p>
                  <Names left={couple.left} right={couple.right} />
                  <Divider />
                  {when ? <p className="rt-eyebrow">{when}</p> : null}
                </div>
              </section>

              <section className="rt-section rt-split" id="rt-countdown">
                <Chapter />
                <Pair scene="waiting" ms="420" ratio="703 / 1000" className="rt-waiting rt-reveal" label="Groom checking his watch and bride waiting" />
                <div className="rt-copy rt-reveal">
                  <h2 className="rt-title">Nearly Time!</h2>
                  <p className="rt-eyebrow">Left until the wedding</p>
                  <div className="rt-count" aria-label="Time until wedding">
                    {["Days", "Hours", "Minutes", "Seconds"].map((unit, index) => (
                      <div key={unit}>
                        <b>{String(count[index]).padStart(2, "0")}</b>
                        <small>{unit.toUpperCase()}</small>
                      </div>
                    ))}
                  </div>
                  <Divider />
                  <Thread />
                </div>
              </section>

              <section className="rt-section" id="rt-schedule">
                <Chapter />
                <Pair scene="gifts" ms="300" ratio="1000 / 899" className="rt-gifts rt-reveal" label="Bride leading groom carrying wedding presents" />
                <h2 className="rt-script rt-reveal">The day</h2>
                {fields.date ? <p className="rt-eyebrow">{dayTitle(fields.date)}</p> : null}
                <div className="rt-timeline">
                  <div className="rt-stem" aria-hidden="true">
                    <svg viewBox="0 0 32 28">
                      <path d="M16 26C3 17 2 10 7 6C10 4 14 7 16 11C18 7 22 4 25 6C30 10 29 17 16 26Z" />
                    </svg>
                  </div>
                  {events.map((item, index) => {
                    const maps = item.place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.place)}` : "";
                    const wait = index > 0 ? laterThan(events[index - 1].time, item.time) : "";
                    return (
                      <article className="rt-event" key={`${item.time}-${item.title}`}>
                        {wait ? <p className="rt-later">{wait}</p> : null}
                        {item.time ? <time>{item.time}</time> : null}
                        <h3>{item.title}</h3>
                        <p>
                          {item.detail ? <>{item.detail}<br /></> : null}
                          {item.place ? <strong>{item.place}</strong> : null}
                        </p>
                        <div className="rt-actions">
                          {maps ? <a className="rt-button" target="_blank" rel="noopener noreferrer" href={maps}>⌖ Map</a> : null}
                          <button className="rt-button" type="button" onClick={() => downloadCalendar(item, fields.date, names)}>Add to calendar</button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>

              <section className="rt-section rt-split" id="rt-story">
                <Chapter />
                <Pair scene="proposal" ms="650,350" ratio="1000 / 850" className="rt-proposal rt-reveal" label="Groom proposing and bride reacting with surprise" />
                <div className="rt-copy rt-reveal">
                  <h2 className="rt-script">Our Story</h2>
                  <Divider />
                  {beats.map((text, index) => (
                    <p key={text}>{index === 0 || index === beats.length - 1 ? <em>{text}</em> : text}</p>
                  ))}
                </div>
              </section>

              <section className="rt-section" id="rt-dress">
                <Chapter />
                <h2 className="rt-script rt-reveal">Dress code</h2>
                <Divider />
                <p>Dress to celebrate, and make yourself comfortable.</p>
                <div className="rt-dress rt-reveal">
                  <div>
                    <svg viewBox="0 0 120 150" fill="#d9a5a0" stroke="#70594c" strokeWidth="1.3" strokeLinejoin="round" aria-hidden="true">
                      <path d="M46 12L53 22Q60 29 67 22L74 12 82 18 74 56Q81 85 104 132Q60 148 16 132Q39 85 46 56L38 18Z" />
                      <path d="M46 56Q60 62 74 56M54 62L40 131M66 62L79 131" fill="none" />
                    </svg>
                    <p className="rt-eyebrow">Ladies</p>
                    <p>{ladies}</p>
                  </div>
                  <div>
                    <svg viewBox="0 0 120 150" stroke="#70594c" strokeWidth="1.3" strokeLinejoin="round" aria-hidden="true">
                      <path d="M45 13L23 23 15 88 31 93 36 49 37 87 36 140H56L60 94 64 140H84L83 87 84 49 89 93 105 88 97 23 75 13Z" fill="#a39a90" />
                      <path d="M45 13L60 25 75 13 68 57 60 69 52 57Z" fill="#faf5e9" />
                      <path d="M60 25L65 33 60 55 55 33Z" fill="#a3292b" />
                      <path d="M45 13L38 39 53 54 48 59 60 75 72 59 67 54 82 39 75 13M37 87H83" fill="none" />
                    </svg>
                    <p className="rt-eyebrow">Gentlemen</p>
                    <p>{gentlemen}</p>
                  </div>
                </div>
              </section>

              <section className="rt-section" id="rt-gallery">
                <Chapter />
                <img className="rt-scene-art rt-reveal" src={`${ART}/gallery-couple.webp`} alt="Bride and groom holding an ornate picture frame together" width="880" height="1100" loading="lazy" decoding="async" />
                <p className="rt-eyebrow">Little moments</p>
                <h2 className="rt-script rt-reveal">Our moments</h2>
                <Divider />
                <div className="rt-shots rt-reveal">
                  {photos.map((src, index) => (
                    <figure key={src}>
                      <img src={src} alt={`${names} photograph ${index + 1}`} loading="lazy" decoding="async" />
                    </figure>
                  ))}
                </div>
                {samples ? <p className="rt-hint">A few sample photographs from the studio gallery.</p> : null}
              </section>

              <section className="rt-section" id="rt-rsvp">
                <Chapter />
                <img className="rt-scene-art rt-postbox-art rt-reveal" src={`${ART}/rsvp-couple-postbox.webp`} alt="Groom carrying the bride as she posts a letter into a vintage red postbox" width="880" height="1100" loading="lazy" decoding="async" />
                <h2 className="rt-script">Kindly reply</h2>
                {deadline ? <p className="rt-eyebrow">By {deadline}</p> : null}
                <p><em>We would love to celebrate with you.</em></p>
                <div className="rt-letter rt-reveal">
                  <span className="rt-postmark" aria-hidden="true">♥</span>
                  <h3>Dear {names},</h3>
                  {sent ? (
                    <div className="rt-confirm">
                      <div className="rt-heart">{answer === "accept" ? "♥" : "♡"}</div>
                      <h3>{answer === "accept" ? "Accept with pleasure" : "Decline with regret"}</h3>
                      <p>
                        {answer === "accept"
                          ? `Thank you, ${name.trim()}. We look forward to celebrating with you!`
                          : `Thank you, ${name.trim()}. We'll miss you and appreciate your reply.`}
                      </p>
                      <button className="rt-button" type="button" style={{ marginTop: 20 }} onClick={() => setSent(false)}>Change your reply</button>
                    </div>
                  ) : (
                    <form onSubmit={(event) => void submit(event)}>
                      <p>Will you be attending?</p>
                      <div className="rt-choices" role="group" aria-label="Attendance">
                        <button type="button" className={answer === "accept" ? "rt-choice is-on" : "rt-choice"} aria-pressed={answer === "accept"} onClick={() => setAnswer("accept")}>
                          <svg className="rt-heart-mark" viewBox="0 0 32 30" aria-hidden="true">
                            <path d="M16 27C7 19 2 14.5 2 9.2A6.6 6.6 0 0 1 16 6.4 6.6 6.6 0 0 1 30 9.2C30 14.5 25 19 16 27Z" />
                          </svg>
                          Accept with pleasure
                        </button>
                        <button type="button" className={answer === "decline" ? "rt-choice is-on" : "rt-choice"} aria-pressed={answer === "decline"} onClick={() => setAnswer("decline")}>
                          <span>×</span>Decline with regret
                        </button>
                      </div>
                      <div className="rt-field">
                        <label htmlFor="rt-name">Full name</label>
                        <input id="rt-name" autoComplete="name" required maxLength={120} placeholder="Your name" value={name} onChange={(event) => setName(event.target.value)} />
                      </div>
                      <div hidden={answer === "decline"}>
                        <div className="rt-guests">
                          <label htmlFor="rt-guests">How many of you?</label>
                          <select id="rt-guests" value={guests} onChange={(event) => setParty(Number(event.target.value))}>
                            {Array.from({ length: 10 }, (_, index) => index + 1).map((count) => (
                              <option key={count} value={count}>{count}</option>
                            ))}
                          </select>
                        </div>
                        <p className="rt-hint">This fills every menu. Change any below.</p>
                        {events.map((item) => (
                          <div className="rt-menu" key={item.title}>
                            <div>
                              <strong>{item.title}</strong>
                              {item.time ? <small>{item.time}</small> : null}
                            </div>
                            <select
                              aria-label={`${item.title} guests`}
                              value={menu[item.title] ?? guests}
                              onChange={(event) => setMenu((current) => ({ ...current, [item.title]: Number(event.target.value) }))}
                            >
                              {Array.from({ length: 11 }, (_, index) => index).map((count) => (
                                <option key={count} value={count}>{count}</option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                      <div className="rt-field">
                        <label htmlFor="rt-note">A note for the couple (optional)</label>
                        <textarea id="rt-note" rows={3} maxLength={1000} value={message} onChange={(event) => setMessage(event.target.value)} />
                      </div>
                      <p className="rt-error" role="alert">{error}</p>
                      <ReplyError text={failure} />
                      <button className="rt-button is-primary" type="submit" disabled={busy}>{busy ? "Sending…" : "Send"}</button>
                      <p className="rt-hint">Your reply goes straight to {names}.</p>
                    </form>
                  )}
                </div>
              </section>

              <section className="rt-section" id="rt-thanks">
                <Chapter />
                <div className="rt-heart rt-reveal">♡</div>
                <h2 className="rt-script">With love</h2>
                <Names left={couple.left} right={couple.right} />
                {when ? <p className="rt-eyebrow">{when}</p> : null}
                <Divider mark="♥" />
                <p>We can't wait to celebrate with you.</p>
                <a className="rt-eyebrow rt-made" href={madeWithHref("redthread")}>Made with InvitesReady</a>
                <InstagramLink />
              </section>
        </div>
      </div>
    </div>
  );
}
