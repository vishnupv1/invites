import { useEffect, useRef, useState } from "react";
import { assetUrl } from "../api";
import { songFile } from "../data/music";
import "./song-control.css";

export function SongControl({ src, autoplay = true }: { src: string; autoplay?: boolean }) {
  const own = useRef<HTMLAudioElement>(null);
  const want = useRef(autoplay);
  const heard = useRef(false);
  const [on, setOn] = useState(autoplay);
  const [loading, setLoading] = useState(false);

  function targets() {
    const file = songFile(src);
    const others = [...document.querySelectorAll("audio")].filter((node) => {
      if (node === own.current) return false;
      const url = node.currentSrc || node.getAttribute("src") || "";
      return url.includes(file);
    });
    if (others.length) {
      if (own.current && !own.current.paused) own.current.pause();
      return others;
    }
    return own.current ? [own.current] : [];
  }

  function play() {
    targets().forEach((node) => {
      node.muted = false;
      void node.play().then(() => {
        heard.current = true;
      }).catch(() => {});
    });
  }

  useEffect(() => {
    if (!autoplay && !want.current) {
      setOn(false);
      targets().forEach((node) => node.pause());
      return;
    }
    want.current = true;
    setOn(true);
    heard.current = false;
    // Browsers only allow sound after a tap, so nothing is fetched before one.
    if (navigator.userActivation?.hasBeenActive !== false) play();
    if (!autoplay) return;
    const onGesture = () => {
      if (want.current) play();
    };
    document.addEventListener("pointerdown", onGesture);
    return () => document.removeEventListener("pointerdown", onGesture);
  }, [src, autoplay]);

  function toggle() {
    const nodes = targets();
    const audible = nodes.some((node) => !node.paused && !node.muted);
    if (!heard.current || !audible) {
      want.current = true;
      setOn(true);
      play();
      return;
    }
    const next = !on;
    want.current = next;
    setOn(next);
    nodes.forEach((node) => {
      node.muted = !next;
      if (next) void node.play().catch(() => {});
    });
  }

  return (
    <>
      <button type="button" className={loading ? "song-toggle is-loading" : "song-toggle"} aria-busy={loading} aria-pressed={on} aria-label={on ? "Mute music" : "Play music"} onClick={toggle}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M9 18V6l10-2v12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="7" cy="18" r="2.4" />
          <circle cx="17" cy="16" r="2.4" />
          {on ? null : <path d="M5 19 19 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />}
        </svg>
      </button>
      <audio ref={own} src={assetUrl(src)} loop preload="none" onWaiting={() => setLoading(true)} onPlaying={() => setLoading(false)} onPause={() => setLoading(false)} onError={() => setLoading(false)} />
    </>
  );
}
