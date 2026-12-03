import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { assetUrl } from "../api";
import { eventName, packOf } from "../data/custom";
import { useFonts } from "../lib/fonts";
import { madeWithHref } from "../lib/share";
import type { InviteFields } from "../types";
import "./lotus-engage.css";

type Phase = "closed" | "opening" | "open";
type Reply = { name: string; note: string; attending: boolean };

const ART = {
  corner: "/lotus-engage/corner.webp",
  spray: "/lotus-engage/spray.webp",
  wreath: "/lotus-engage/wreath.webp",
  hands: "/lotus-engage/hands.webp",
  frame: "/lotus-engage/frame.webp",
  shutter: "/lotus-engage/shutter.webp",
  shutterL: "/lotus-engage/shutter-l.webp",
  shutterR: "/lotus-engage/shutter-r.webp",
  room: "/lotus-engage/room.webp",
  roomD: "/lotus-engage/room-d.webp",
  dove: "/lotus-engage/dove.webp",
  garland: "/lotus-engage/garland.webp",
};

const PHOTOS = ["/lotus-engage/photo-1.webp", "/lotus-engage/photo-2.webp", "/lotus-engage/photo-3.webp"];
const PETALS = ["/lotus-engage/petal-1.webp", "/lotus-engage/petal-2.webp", "/lotus-engage/petal-3.webp"];
const FALLS = [
  { left: "5%", size: 22, x: 40, r: 220, dur: 9, delay: 0 },
  { left: "34%", size: 30, x: -46, r: -245, dur: 11.2, delay: 0.9 },
  { left: "63%", size: 38, x: 52, r: 270, dur: 13.4, delay: 1.8 },
  { left: "92%", size: 22, x: -58, r: -295, dur: 15.6, delay: 2.7 },
  { left: "26%", size: 30, x: 64, r: 320, dur: 9, delay: 3.6 },
  { left: "55%", size: 38, x: -70, r: -345, dur: 11.2, delay: 4.5 },
  { left: "84%", size: 22, x: 76, r: 370, dur: 13.4, delay: 5.4 },
  { left: "18%", size: 30, x: -82, r: -395, dur: 15.6, delay: 6.3 },
  { left: "47%", size: 38, x: 88, r: 420, dur: 9, delay: 7.2 },
  { left: "76%", size: 22, x: -94, r: -445, dur: 11.2, delay: 8.1 },
  { left: "10%", size: 30, x: 100, r: 470, dur: 13.4, delay: 9 },
  { left: "39%", size: 38, x: -106, r: -495, dur: 15.6, delay: 9.9 },
  { left: "68%", size: 22, x: 112, r: 520, dur: 9, delay: 10.8 },
  { left: "2%", size: 30, x: -118, r: -545, dur: 11.2, delay: 11.7 },
];

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const SAMPLE_DATE = "2027-04-18";
const SAMPLE_RSVP = "2027-03-18";

function whenOf(iso: string) {
  const day = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(day.getTime())) return { d: "", m: "", y: "", mon: "" };
  return {
    d: String(day.getDate()).padStart(2, "0"),
    m: String(day.getMonth() + 1).padStart(2, "0"),
    y: String(day.getFullYear()),
    mon: MONTHS[day.getMonth()],
  };
}

function pretty(iso: string) {
  const day = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(day.getTime())) return iso;
  return day.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function parseKick(kick: string, year: number) {
  const match = kick.toUpperCase().match(/(\d{1,2})\s+([A-Z]{3,})(?:\s+(\d{4}))?/);
  if (!match) return null;
  const month = MONTHS.indexOf(match[2].slice(0, 3));
  const day = Number(match[1]);
  if (month < 0 || !day) return null;
  const parsedYear = match[3] ? Number(match[3]) : year;
  const date = new Date(parsedYear, month, day, 12);
  if (date.getMonth() !== month || date.getDate() !== day) return null;
  return date;
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function isoOf(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function rsvpFor(date: string, rsvpBy: string) {
  if (rsvpBy !== SAMPLE_RSVP || date === SAMPLE_DATE) return rsvpBy;
  const wedding = new Date(`${date}T12:00:00`);
  const sample = new Date(`${SAMPLE_DATE}T12:00:00`);
  const deadline = new Date(`${SAMPLE_RSVP}T12:00:00`);
  if (Number.isNaN(wedding.getTime())) return rsvpBy;
  const delta = Math.round((wedding.getTime() - sample.getTime()) / 86400000);
  return isoOf(addDays(deadline, delta));
}

function clockTime(value: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return value.trim();
  const hours = Number(match[1]);
  const suffix = hours >= 12 ? "PM" : "AM";
  const hour = hours % 12 || 12;
  return `${hour}:${match[2]} ${suffix}`;
}

function cityOf(address: string) {
  const bits = address.split(",").map((part) => part.trim()).filter(Boolean);
  if (bits.length > 1) return bits[bits.length - 2];
  return bits[0] || "";
}

function Frame({ src, alt, mark, lazy = false }: { src?: string; alt?: string; mark?: string; lazy?: boolean }) {
  const loading = lazy ? "lazy" as const : undefined;
  return (
    <div className="le-pol">
      {src ? (
        <img className="le-in" src={src} alt={alt || ""} loading={loading} />
      ) : (
        <div className="le-mono">
          <img src={ART.wreath} alt="" loading={loading} />
          <span>
            {mark?.includes("&") ? (
              <>
                {mark.split("&")[0]}
                <i>&amp;</i>
                {mark.split("&")[1]}
              </>
            ) : mark}
          </span>
        </div>
      )}
      <img className="le-fr" src={ART.frame} alt="" loading={loading} />
    </div>
  );
}

export function LotusEngageInvite({
  fields,
  onReply,
  quiet = false,
}: {
  fields: InviteFields;
  wishes?: { name: string; note: string }[];
  onReply?: (reply: Reply) => void | Promise<void>;
  quiet?: boolean;
}) {
  useFonts("Mrs Saint Delafield", "Pinyon Script", "Allura", "Cinzel", "Cormorant Garamond");
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const stdRef = useRef<HTMLElement>(null);
  const timer = useRef(0);
  const nameId = useId();
  const noteId = useId();
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [phase, setPhase] = useState<Phase>(quiet ? "open" : "closed");
  const [now, setNow] = useState(() => Date.now());
  const [seen, setSeen] = useState(quiet);
  const [name, setName] = useState("");
  const [attend, setAttend] = useState<"yes" | "no">("yes");
  const [guests, setGuests] = useState(2);
  const [off, setOff] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [nameError, setNameError] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const pack = packOf("lotusengage", fields.lines);
  const when = whenOf(fields.date);
  const wedding = new Date(`${fields.date}T12:00:00`);
  const weddingOk = !Number.isNaN(wedding.getTime());
  const year = weddingOk ? wedding.getFullYear() : 2027;
  const main = {
    d: when.d,
    m: when.mon,
    n: eventName(fields.lines, "ceremonyName", "The Engagement"),
    t: fields.time ? clockTime(fields.time) : "",
    v: fields.venue || "",
  };
  const extras = (pack.programme ?? []).slice(1).filter((item) => item.title.trim()).map((item) => {
    const at = parseKick(item.kick || "", year);
    return {
      d: at ? String(at.getDate()).padStart(2, "0") : "",
      m: at ? MONTHS[at.getMonth()] : "",
      n: item.title.trim(),
      t: item.time,
      v: item.text,
    };
  });
  const shown = [main, ...extras].filter((item) => item.n.trim());
  const replyBy = rsvpFor(fields.date, fields.rsvpBy);
  const sameMonth = shown.length > 0 && shown.every((item) => item.m === shown[0].m);
  const dayNums = shown.map((item) => Number.parseInt(item.d, 10)).filter((day) => !Number.isNaN(day));
  const span = !sameMonth && shown.length > 1
    ? `${Number(shown[0].d)} ${shown[0].m} – ${Number(shown[shown.length - 1].d)} ${shown[shown.length - 1].m}`
    : dayNums.length > 1
      ? `${Math.min(...dayNums)} – ${Math.max(...dayNums)}`
      : shown[0]?.d || when.d;
  const spanMonth = sameMonth ? (shown[0]?.m || when.mon) : "";
  const couple = fields.names.split("&").map((part) => part.trim());
  const first = couple[0] || "Aarohi";
  const second = couple[1] || "Vihaan";
  const mark = `${first.charAt(0)}&${second.charAt(0)}`;
  const photoAt = (index: number) => (fields.photos[index] ? assetUrl(fields.photos[index]) : PHOTOS[index % PHOTOS.length]);
  const opening = [0, 1, 2].map(photoAt);
  const later = [3, 4, 5].map(photoAt);
  const place = [fields.venue, cityOf(fields.address)].filter(Boolean).join(" · ").toUpperCase();
  const left = Math.max(0, new Date(`${fields.date}T${fields.time || "18:00"}:00+05:30`).getTime() - now);
  const countdown = {
    days: Math.floor(left / 86400000),
    hours: Math.floor(left / 3600000) % 24,
    minutes: Math.floor(left / 60000) % 60,
    seconds: Math.floor(left / 1000) % 60,
  };

  useEffect(() => {
    if (phase === "closed") return;
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, [phase]);

  useEffect(() => {
    const node = stdRef.current;
    if (!node || phase !== "open") return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setSeen(true);
    }, { threshold: 0.3 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [phase]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const board = boardRef.current;
    if (!root || !stage || !board) return;
    const apply = () => {
      const width = stage.clientWidth || root.clientWidth || 390;
      const embedded = Boolean(root.closest(".ir-preview, .ir-play"));
      const wide = !embedded && width >= 900;
      const designW = wide ? 1440 : 390;
      const designH = wide ? 900 : 844;
      const windowH = window.visualViewport?.height ?? window.innerHeight;
      let frame = windowH;
      if (embedded) {
        frame = root.closest(".ir-preview-stage")?.clientHeight || 844;
      } else {
        let box = root.parentElement;
        while (box) {
          const overflowY = getComputedStyle(box).overflowY;
          const clips = overflowY === "hidden" || overflowY === "clip" || overflowY === "auto" || overflowY === "scroll";
          if (clips && box.clientHeight > 80 && box.clientHeight < windowH - 4) {
            frame = box.clientHeight;
            break;
          }
          box = box.parentElement;
        }
      }
      const scale = width / designW;
      const scaled = designH * scale;
      const closed = !root.classList.contains("is-open");
      const height = closed ? frame : scaled;
      const focusTop = scaled * (wide ? 0.08 : 0.14);
      const focusBottom = scaled * (wide ? 0.78 : 0.72);
      let shift = 0;
      if (closed && scaled > frame + 1) {
        const focus = focusBottom - focusTop;
        const aimed = focus <= frame ? -(focusTop - (frame - focus) / 2) : -focusTop;
        shift = Math.max(frame - scaled, Math.min(0, aimed));
      } else if (closed && frame > scaled + 1) {
        shift = frame - scaled;
      }
      board.style.width = `${designW}px`;
      board.style.height = `${designH}px`;
      board.style.transform = `translateY(${shift}px) scale(${scale})`;
      stage.style.height = `${height}px`;
      root.style.height = closed ? `${height}px` : "";
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(root);
    window.addEventListener("resize", apply);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", apply);
    };
  }, [phase]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function open() {
    if (phase !== "closed") return;
    if (reduce) {
      setPhase("open");
      return;
    }
    setPhase("opening");
    timer.current = window.setTimeout(() => setPhase("open"), 6500);
  }

  function replay() {
    window.clearTimeout(timer.current);
    setPhase("closed");
    setSeen(false);
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  function directions() {
    const query = fields.lat && fields.lng ? `${fields.lat},${fields.lng}` : `${fields.venue} ${fields.address}`.trim();
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`, "_blank", "noopener,noreferrer");
  }

  function addCal() {
    const start = new Date(`${fields.date}T${fields.time || "18:00"}:00+05:30`);
    const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
    const stamp = (day: Date) => day.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${first} & ${second}`)}&dates=${stamp(start)}/${stamp(end)}&location=${encodeURIComponent(`${fields.venue}, ${fields.address}`)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function submit() {
    if (!name.trim()) {
      setNameError(true);
      return;
    }
    const joining = shown.filter((item) => !off.includes(item.n)).map((item) => item.n);
    setSending(true);
    try {
      await onReply?.({
        name: name.trim(),
        attending: attend === "yes",
        note: attend === "yes"
          ? `${guests} ${guests === 1 ? "guest" : "guests"}${joining.length ? ` · ${joining.join(", ")}` : ""}${note.trim() ? ` · ${note.trim()}` : ""}`
          : note.trim(),
      });
      setDone(true);
    } finally {
      setSending(false);
    }
  }

  return (
    <div
      ref={rootRef}
      className={`le${phase !== "closed" ? " is-go" : ""}${phase === "open" ? " is-open" : ""}`}
      data-motion={reduce ? "off" : "on"}
    >
      <section className="le-stage" ref={stageRef} aria-label="Opening">
        <div className="le-board" ref={boardRef}>
          <div className="le-a2">
            <div className="le-view" />
            <div className="le-win">
              <div className="le-leaf le-left">
                <img className="le-shutter-m" src={ART.shutter} alt="" />
                <img className="le-shutter-d" src={ART.shutterL} alt="" />
              </div>
              <div className="le-leaf le-right">
                <img className="le-shutter-m le-mirror" src={ART.shutter} alt="" />
                <img className="le-shutter-d" src={ART.shutterR} alt="" />
              </div>
            </div>
            <img className="le-room le-room-m" src={ART.room} alt="" />
            <img className="le-room le-room-d" src={ART.roomD} alt="" />
            {opening.map((src, index) => (
              <div key={index} className={`le-drop le-drop-${index + 1}`}>
                <Frame src={src} alt={`${first} and ${second}`} />
              </div>
            ))}
          </div>
          <div className="le-a1">
            <img className="le-corner tl" src={ART.corner} alt="" />
            <img className="le-corner tr le-mirror" src={ART.corner} alt="" />
            <img className="le-spray" src={ART.spray} alt="" />
            <img className="le-spray side-r le-mirror" src={ART.spray} alt="" />
            <div className="le-intro">
              <span className="le-sub">A LITTLE MOMENT FOR YOU</span>
              <span className="le-names">{first} &amp; {second}</span>
              <span className="le-sub le-stamp">SAVE THE DATE · {when.d} · {when.m} · {when.y}</span>
            </div>
            <span className="le-tap">TAP TO CLICK A PHOTO</span>
            <div className="le-ph">
              <Frame mark={mark} />
            </div>
            <img className="le-hands" src={ART.hands} alt="" />
            <img className="le-spray front" src={ART.spray} alt="" />
            <span className="le-flash" />
          </div>
        </div>
        {phase === "closed" ? (
          <button type="button" className="le-hit" onClick={open} aria-label="Click the camera to open the invitation" />
        ) : null}
        {phase === "open" ? <a className="le-scroll" href="#le-std">SCROLL ↓</a> : null}
      </section>

      <section className={`le-std${seen ? " is-in" : ""}`} id="le-std" ref={stdRef}>
        <img loading="lazy" className="le-garland" src={ART.garland} alt="" />
        <img loading="lazy" className="le-garland r le-mirror" src={ART.garland} alt="" />
        <img loading="lazy" className="le-garden le-garden-m" src="/lotus-engage/garden.webp" alt="" />
        <img loading="lazy" className="le-garden le-garden-d" src="/lotus-engage/garden-d.webp" alt="" />
        <img loading="lazy" className="le-dove" src={ART.dove} alt="" />
        {FALLS.map((petal, index) => (
          <img loading="lazy"
            key={`${petal.left}-${petal.delay}`}
            className={index >= 9 ? "le-fall extra" : "le-fall"}
            src={PETALS[index % 3]}
            alt=""
            style={{
              left: petal.left,
              width: petal.size,
              ["--x" as string]: `${petal.x}px`,
              ["--r" as string]: `${petal.r}deg`,
              animationDuration: `${petal.dur}s`,
              animationDelay: `${petal.delay}s`,
            }}
          />
        ))}
        <div className="le-txt">
          <span className="le-k">{fields.hosts || "Together with their families"}</span>
          <span className="le-big">Save the Date</span>
          <span className="le-couple">{first} <i>&amp;</i> {second}</span>
          <span className="le-dates"><span>{spanMonth}</span><b>{span}</b><span>{when.y}</span></span>
          <span className="le-place">{place}</span>
        </div>
      </section>

      <section className="le-sec" style={{ background: "#FBF3EC" }}>
        <img loading="lazy" className="le-cor tl" src={ART.corner} alt="" />
        <img loading="lazy" className="le-cor is-br" src={ART.corner} alt="" />
        <span className="le-k">The celebrations</span>
        <h2>The celebration</h2>
        <p className="le-lead" style={{ position: "relative", zIndex: 2 }}>{fields.message}</p>
        <div className="le-evs">
          {shown.map((item) => (
            <div className="le-ev" key={`${item.d}-${item.n}`}>
              <div className="le-dd"><b>{item.d}</b><span>{item.m}</span></div>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span className="le-name">{item.n}</span>
                <span className="le-time">{item.t}</span>
                <span className="le-where">{item.v}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="le-sec le-gal">
        <span className="le-k">Little moments</span>
        <h2>Us, so far</h2>
        <div className="le-fan">
          {later.map((src, index) => <Frame key={index} src={src} alt={`${first} and ${second}`} lazy />)}
        </div>
      </section>

      <section className="le-sec" style={{ background: "linear-gradient(180deg,#FBF3EC,#F7E6E4)" }}>
        <span className="le-k">Counting down</span>
        <h2>Until our forever</h2>
        <div className="le-clock">
          <img loading="lazy" src={ART.wreath} alt="" />
          <div className="le-clock-face"><b>{countdown.days}</b><span>DAYS TO GO</span></div>
        </div>
        <div className="le-row">
          {([[countdown.hours, "HOURS"], [countdown.minutes, "MINUTES"], [countdown.seconds, "SECONDS"]] as const).map(([value, label]) => (
            <div className="le-box" key={label}><b>{String(value).padStart(2, "0")}</b><span>{label}</span></div>
          ))}
        </div>
        <div className="le-venue">
          <div className="le-venue-photo" />
          <div className="le-venue-copy">
            <span className="le-k">The venue</span>
            <b>{fields.venue}</b>
            <span className="le-lead" style={{ fontSize: 17, fontStyle: "italic" }}>{fields.address}</span>
            <div className="le-actions" style={{ marginTop: 10 }}>
              <button type="button" className="le-btn" onClick={directions}>OPEN IN MAPS</button>
              <button type="button" className="le-btn line" onClick={addCal}>ADD TO CALENDAR</button>
            </div>
          </div>
        </div>
      </section>

      <section className="le-sec" id="le-rsvp" style={{ background: "#FBF3EC" }}>
        <img loading="lazy" className="le-cor tl" src={ART.corner} alt="" />
        <span className="le-k">RSVP</span>
        <h2>Will you be there?</h2>
        {replyBy ? <span className="le-k" style={{ color: "#8C6F6A" }}>Kindly let us know by {pretty(replyBy)}</span> : null}
        <form className="le-form" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
          {done ? (
            <div className="le-done">
              <div className="le-mark" style={{ width: 120, height: 120 }}>
                <img loading="lazy" src={ART.wreath} alt="" />
                <span>{first.charAt(0)}<i>&amp;</i>{second.charAt(0)}</span>
              </div>
              <span className="le-script" style={{ fontSize: 42 }}>{attend === "yes" ? `See you there, ${name.trim().split(" ")[0] || "friend"}` : "We’ll miss you"}</span>
              <p className="le-lead" style={{ fontSize: 18 }}>
                {attend === "yes"
                  ? `${guests} ${guests === 1 ? "seat is" : "seats are"} saved for you.`
                  : "Thank you for letting us know — your blessings mean the world to us."}
              </p>
              <button type="button" className="le-link" onClick={() => setDone(false)}>CHANGE MY REPLY</button>
            </div>
          ) : (
            <>
              <div>
                <label className="le-lab" htmlFor={nameId}>FULL NAME</label>
                <input id={nameId} className="le-field" value={name} onChange={(event) => { setName(event.target.value); setNameError(false); }} />
                {nameError ? <span className="le-err">PLEASE ENTER YOUR NAME</span> : null}
              </div>
              <div className="le-seg">
                <button type="button" className="le-opt" aria-pressed={attend === "yes"} onClick={() => setAttend("yes")}>Joyfully accept</button>
                <button type="button" className="le-opt" aria-pressed={attend === "no"} onClick={() => setAttend("no")}>Regretfully decline</button>
              </div>
              {attend === "yes" ? (
                <>
                  <div className="le-step">
                    <span className="le-lab">GUESTS</span>
                    <div>
                      <button type="button" aria-label="Fewer guests" onClick={() => setGuests((count) => Math.max(1, count - 1))}>−</button>
                      <b aria-live="polite">{guests}</b>
                      <button type="button" aria-label="More guests" onClick={() => setGuests((count) => Math.min(10, count + 1))}>+</button>
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <span className="le-lab">JOINING US FOR</span>
                    <div className="le-chips">
                      {shown.map((item) => (
                        <button
                          key={item.n}
                          type="button"
                          aria-pressed={!off.includes(item.n)}
                          onClick={() => setOff((current) => current.includes(item.n) ? current.filter((title) => title !== item.n) : [...current, item.n])}
                        >
                          {item.n}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : null}
              <div>
                <label className="le-lab" htmlFor={noteId}>A NOTE FOR THE COUPLE</label>
                <textarea id={noteId} className="le-field" value={note} onChange={(event) => setNote(event.target.value)} />
              </div>
              <button type="submit" className="le-btn" style={{ minHeight: 52 }} disabled={sending}>{sending ? "SENDING…" : "SEND MY REPLY"}</button>
            </>
          )}
        </form>
      </section>

      <footer className="le-foot">
        <div className="le-mark">
          <img loading="lazy" src={ART.wreath} alt="" />
          <span>{first.charAt(0)}<i>&amp;</i>{second.charAt(0)}</span>
        </div>
        <span className="le-script">{first} &amp; {second}</span>
        <span className="le-k" style={{ color: "#8C6F6A" }}>{span} · {when.m} · {when.y}{cityOf(fields.address) ? ` · ${cityOf(fields.address).toUpperCase()}` : ""}</span>
        <button type="button" className="le-link" onClick={replay}>↺ CLICK THE PHOTO AGAIN</button>
        <a className="le-k le-made" href={madeWithHref("lotusengage")}>MADE WITH INVITESREADY</a>
      </footer>
    </div>
  );
}
