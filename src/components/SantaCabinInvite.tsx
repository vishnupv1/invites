import { useEffect, useRef } from "react";
import type { InviteFields } from "../types";
import { useFonts } from "../lib/fonts";
import { sendingLine, wishCopy, wishLangOf, wishUsesMalayalam } from "../lib/wish-copy";
import { cabinPath, mountCabin } from "./santa-cabin-scene";
import "./santa-cabin.css";

export function SantaCabinInvite({ fields, quiet = false }: { fields: InviteFields; quiet?: boolean }) {
  const lang = wishLangOf(fields);
  const copy = wishCopy(lang);
  useFonts("Gloock", "Nunito Sans", "Noto Sans Malayalam");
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
    return mountCabin(
      {
        scroller: scroller.current,
        walk: walk.current,
        canvas: canvas.current,
        cap: cap.current,
        bar: bar.current,
      },
      cabinPath(greeting, wish, copy.scroll, copy.cabinHint),
      quiet,
      { santaHo: copy.santaHo, santaWish: copy.santaWish, failTitle: copy.cabinFail, failBody: copy.fail },
    );
  }, [greeting, wish, quiet, copy.scroll, copy.cabinHint, copy.santaHo, copy.santaWish, copy.cabinFail, copy.fail]);

  return (
    <div className={`${quiet ? "sc is-still" : "sc"}${malayalam ? " is-ml" : ""}`} ref={scroller} lang={lang === "ml" ? "ml" : undefined}>
      <div className="sc-pin">
        <img className="sc-still" src="/covers/cabin.webp" alt="" />
        <canvas ref={canvas} className="sc-stage" aria-label={copy.cabinAria} />
        <div className="sc-shade" />
        <div className="sc-ui">
          <div className={quiet ? "sc-copy" : "sc-copy is-scrolling"}>
            <p className="sc-from">{sendingLine(sender, lang)}</p>
            <div ref={cap} className="sc-cap" aria-live="polite">
              <h1>{quiet ? greeting : copy.scroll}</h1>
              <p>{quiet ? wish : ""}</p>
              <p className="sc-hint" />
            </div>
            {quiet ? null : <span className="sc-scroll-cue" aria-hidden="true" />}
          </div>
        </div>
        <div ref={bar} className="sc-bar" />
      </div>
      <div ref={walk} className="sc-walk" />
    </div>
  );
}
