import { useEffect, useRef } from "react";
import type { InviteFields } from "../types";
import { useFonts } from "../lib/fonts";
import { sendingLine, wishCopy, wishLangOf, wishUsesMalayalam } from "../lib/wish-copy";
import { giftRoomPath, mountGiftRoom } from "./gift-room-scene";
import "./gift-room.css";

export function GiftRoomInvite({ fields, quiet = false }: { fields: InviteFields; quiet?: boolean }) {
  const lang = wishLangOf(fields);
  const copy = wishCopy(lang);
  useFonts("Figtree", "Gloock", "Noto Sans Malayalam");
  const scroller = useRef<HTMLDivElement>(null);
  const walk = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cap = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const sender = fields.names.trim() || fields.hosts.trim() || copy.love;
  const greeting = fields.title.trim() || copy.greeting;
  const wish = fields.message.trim() || copy.wish;
  const malayalam = wishUsesMalayalam(lang, sender, greeting, wish);

  useEffect(() => {
    if (!scroller.current || !walk.current || !canvas.current || !cap.current || !bar.current) return;
    return mountGiftRoom(
      {
        scroller: scroller.current,
        walk: walk.current,
        canvas: canvas.current,
        cap: cap.current,
        bar: bar.current,
      },
      giftRoomPath(greeting, wish, copy.scroll, copy.roomHint),
      quiet,
      { failTitle: copy.roomFail, failBody: copy.fail },
    );
  }, [greeting, wish, quiet, copy.scroll, copy.roomHint, copy.roomFail, copy.fail]);

  return (
    <div className={`${quiet ? "gr is-still" : "gr"}${malayalam ? " is-ml" : ""}`} ref={scroller} lang={lang === "ml" ? "ml" : undefined}>
      <div className="gr-pin">
        <img className="gr-still" src="/covers/giftroom.webp" alt="" />
        <canvas ref={canvas} className="gr-stage" aria-label={copy.roomAria} />
        <div className="gr-shade" />
        <div className="gr-ui">
          <div className={quiet ? "gr-copy" : "gr-copy is-scrolling"}>
            <p className="gr-from">{sendingLine(sender, lang)}</p>
            <div ref={cap} className="gr-cap" aria-live="polite">
              <h1>{quiet ? greeting : copy.scroll}</h1>
              <p>{quiet ? wish : ""}</p>
              <p className="gr-hint" />
            </div>
            {quiet ? null : <span className="gr-scroll-cue" aria-hidden="true" />}
          </div>
        </div>
        <div ref={bar} className="gr-bar" />
      </div>
      <div ref={walk} className="gr-walk" />
    </div>
  );
}
