import { useEffect, useRef } from "react";
import type { InviteFields } from "../types";
import { useFonts } from "../lib/fonts";
import { giftRoomPath, mountGiftRoom } from "./gift-room-scene";
import "./gift-room.css";

export function GiftRoomInvite({ fields, quiet = false }: { fields: InviteFields; quiet?: boolean }) {
  useFonts("Figtree", "Gloock");
  const scroller = useRef<HTMLDivElement>(null);
  const walk = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cap = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const sender = fields.names.trim() || fields.hosts.trim() || "With love";
  const greeting = fields.title.trim() || "Merry Christmas";
  const wish = fields.message.trim() || "May your heart be light, your home be happy, and your new year sparkle with beautiful possibilities.";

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
      giftRoomPath(greeting, wish),
      quiet,
    );
  }, [greeting, wish, quiet]);

  return (
    <div className={quiet ? "gr is-still" : "gr"} ref={scroller}>
      <div className="gr-pin">
        <canvas ref={canvas} className="gr-stage" aria-label="A 3D walk from the street, through a house, to a corner full of gifts" />
        <div className="gr-shade" />
        <div className="gr-ui">
          <div className={quiet ? "gr-copy" : "gr-copy is-scrolling"}>
            <p className="gr-from">From {sender}</p>
            <div ref={cap} className="gr-cap" aria-live="polite">
              <h1>{quiet ? greeting : "Scroll"}</h1>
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
