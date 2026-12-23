import { useEffect, useRef } from "react";
import type { InviteFields } from "../types";
import { useFonts } from "../lib/fonts";
import { cabinPath, mountCabin } from "./santa-cabin-scene";
import "./santa-cabin.css";

export function SantaCabinInvite({ fields, quiet = false }: { fields: InviteFields; quiet?: boolean }) {
  useFonts("Caprasimo", "Nunito Sans");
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
    return mountCabin(
      {
        scroller: scroller.current,
        walk: walk.current,
        canvas: canvas.current,
        cap: cap.current,
        bar: bar.current,
      },
      cabinPath(greeting, wish),
      quiet,
    );
  }, [greeting, wish, quiet]);

  return (
    <div className={quiet ? "sc is-still" : "sc"} ref={scroller}>
      <div className="sc-pin">
        <canvas ref={canvas} className="sc-stage" aria-label="A 3D walk through the snow into a cabin, ending at a Christmas tree with Santa and gifts" />
        <div className="sc-shade" />
        <div className="sc-ui">
          <div className={quiet ? "sc-copy" : "sc-copy is-scrolling"}>
            <p className="sc-from">From {sender}</p>
            <div ref={cap} className="sc-cap" aria-live="polite">
              <h1>{quiet ? greeting : "Scroll"}</h1>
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
