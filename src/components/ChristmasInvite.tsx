import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { InviteFields } from "../types";
import { useFonts } from "../lib/fonts";
import { madeWithHref } from "../lib/share";
import { InstagramLink } from "./InstagramLink";
import { FallingSnow } from "./shell/FallingSnow";
import "./christmas.css";

const ART = {
  cottage: "/christmas/cottage.webp",
  reindeer: "/christmas/reindeer.webp",
  santa: "/christmas/santa.webp",
  giftLid: "/christmas/gift-lid.webp",
  giftOpen: "/christmas/gift-open.webp",
  frame: "/christmas/wish-frame.webp",
  snowman: "/christmas/snowman.webp",
  tree: "/christmas/tree.webp",
  sleigh: "/christmas/sleigh.webp",
  wreath: "/christmas/wreath.webp",
};

export function ChristmasInvite({ fields, quiet = false }: { fields: InviteFields; quiet?: boolean }) {
  useFonts("Inspiration", "Caramel", "Nunito", "Great Vibes", "Cormorant Garamond", "Cinzel Decorative");
  const rootRef = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<"closed" | "opening" | "wish">("closed");
  const opened = phase === "wish";
  const sender = fields.names.trim() || fields.hosts.trim() || "With love";
  const greeting = fields.title.trim() || "Merry Christmas";
  const wish = fields.message.trim() || "May your heart be light, your home be happy, and your new year sparkle with beautiful possibilities.";

  function openGift() {
    if (phase !== "closed") return;
    setPhase("opening");
  }

  useEffect(() => {
    if (phase !== "opening") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(() => setPhase("wish"), reduce ? 0 : 1800);
    return () => window.clearTimeout(id);
  }, [phase]);

  useEffect(() => {
    if (!opened) return;
    const root = rootRef.current;
    if (!root) return;
    const sections = [...root.querySelectorAll<HTMLElement>(".xm-sec")];
    const reduce = quiet || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      sections.forEach((section) => section.classList.add("is-in"));
      return;
    }
    let scroller: HTMLElement | Window = window;
    const mark = () => {
      const viewBottom = scroller instanceof Window ? window.innerHeight : scroller.getBoundingClientRect().bottom;
      for (const section of sections) {
        if (section.classList.contains("is-in")) continue;
        if (section.getBoundingClientRect().top < viewBottom - 36) section.classList.add("is-in");
      }
    };
    const frame = window.requestAnimationFrame(() => {
      let node: HTMLElement | null = root;
      while (node) {
        const overflowY = getComputedStyle(node).overflowY;
        const canScroll = (overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight + 1;
        if (canScroll) {
          scroller = node;
          break;
        }
        node = node.parentElement;
      }
      mark();
      scroller.addEventListener("scroll", mark, { passive: true });
    });
    return () => {
      window.cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", mark);
    };
  }, [opened, quiet]);

  async function shareWish() {
    const text = `${greeting}! ${wish} — ${sender}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: greeting, text, url: location.href });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${location.href}`);
    } catch {
      /* Sharing can be cancelled. The greeting stays on the page. */
    }
  }

  return (
    <article ref={rootRef} className={`xm${quiet ? " is-quiet" : ""}${opened ? " is-open" : ""}`}>
      {quiet ? null : <FallingSnow fixed />}

      {opened ? (
        <>
          <section className="xm-sec xm-hero">
            <p className="xm-kicker">A season of wonder · 2026</p>
            <h1>{greeting}</h1>
            <p className="xm-sub">May your days be merry, bright and full of little miracles.</p>
            <img className="xm-art xm-cottage" src={ART.cottage} alt="" />
            <p className="xm-dear">From {sender}</p>
          </section>

          <section className="xm-sec xm-story">
            <img className="xm-art" src={ART.reindeer} alt="" />
            <p className="xm-kicker is-red">A little something for you</p>
            <h2>From our hearts to your home</h2>
            <p>May the warmth of the season find its way into every corner of your home, bringing laughter, comfort and moments worth keeping.</p>
          </section>

          <section className="xm-sec xm-gift">
            <p className="xm-kicker">A tiny surprise</p>
            <h2>There's magic inside</h2>
            <img className="xm-art xm-santa" src={ART.giftOpen} alt="" />
            <p className="xm-caption">Your gift is a little reminder: you are loved.</p>
          </section>

          <section className="xm-sec xm-wish">
            <p className="xm-kicker is-red">A wish just for you</p>
            <h2>With love, this Christmas</h2>
            <div className="xm-frame">
              <img src={ART.frame} alt="" />
              <div className="xm-frame-copy">
                <p className="xm-to">A wish for you</p>
                <h3>Warmest wishes</h3>
                <p>{wish}</p>
                <small>From {sender}</small>
              </div>
            </div>
          </section>

          <section className="xm-sec xm-winter">
            <img className="xm-art" src={ART.snowman} alt="" />
            <p className="xm-kicker is-red">A little winter cheer</p>
            <h2>Let it snow, let it glow</h2>
            <p>May you find reasons to smile in the smallest things: a warm cup, a familiar song, and the people who make life feel like home.</p>
          </section>

          <section className="xm-sec xm-tree">
            <img className="xm-art" src={ART.tree} alt="" />
            <div className="xm-note">
              <p className="xm-kicker is-red">Gather close</p>
              <h2>The brightest kind of magic</h2>
              <p>It isn't under the tree. It's in the stories we share, the hands we hold, and the love that makes every place feel like home.</p>
            </div>
          </section>

          <section className="xm-sec xm-sleigh">
            <p className="xm-kicker">Across the winter sky</p>
            <h2>Sending joy your way</h2>
            <p>May a little Christmas magic follow you wherever the coming year takes you.</p>
            <img className="xm-art xm-sleigh-art" src={ART.sleigh} alt="" />
          </section>

          <section className="xm-sec xm-close">
            <img className="xm-art xm-wreath" src={ART.wreath} alt="" />
            <h2>Merry and bright</h2>
            <p>Wishing you a Christmas wrapped in love and a New Year filled with wonder.</p>
            <p className="xm-sign">{sender}</p>
            {quiet ? null : (
              <button type="button" className="xm-btn is-solid" onClick={() => { void shareWish(); }}>
                Share this wish
              </button>
            )}
            <footer>
              <Link to={madeWithHref("christmas")}>Made with InvitesReady</Link>
              <InstagramLink />
            </footer>
          </section>
        </>
      ) : (
        <section className="xm-sec xm-gate">
          <p className="xm-kicker">A season of wonder · 2026</p>
          <h1>{greeting}</h1>
          <p className="xm-sub">A Christmas wish from {sender}</p>
          <div className={`xm-hold${phase === "opening" ? " is-opening" : ""}`}>
            <img className="xm-santa" src={ART.santa} alt="" />
            <img className="xm-gift-box" src={ART.giftOpen} alt="" />
            <button
              type="button"
              className="xm-gift-lid"
              onClick={openGift}
              aria-label="Open your gift"
              disabled={phase === "opening"}
            >
              <img src={ART.giftLid} alt="" />
            </button>
          </div>
          <p className="xm-hint">{phase === "opening" ? "Opening your gift" : "Tap the gift to open"}</p>
        </section>
      )}
    </article>
  );
}
