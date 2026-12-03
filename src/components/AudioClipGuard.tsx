import { useEffect } from "react";
import { SONGS, clipStart, librarySong } from "../data/music";

/** Starts a library song at the chosen point, then lets it play through and loop from there. */
export function AudioClipGuard({ src }: { src: string }) {
  useEffect(() => {
    const chosen = librarySong(src);
    const chosenStart = clipStart(src);

    function startFor(url: string) {
      const song = SONGS.find((item) => url.includes(item.src));
      if (!song) return null;
      return chosen && song.src === chosen.src ? chosenStart : 0;
    }

    function fromEvent(event: Event) {
      const node = event.target;
      if (!(node instanceof HTMLAudioElement)) return null;
      const start = startFor(node.currentSrc || node.src);
      return start === null ? null : { node, start };
    }

    function onPlay(event: Event) {
      const found = fromEvent(event);
      if (!found || found.start <= 0) return;
      if (found.node.currentTime < found.start - 0.3) found.node.currentTime = found.start;
    }

    function onTime(event: Event) {
      const found = fromEvent(event);
      if (!found || found.start <= 0) return;
      if (found.node.currentTime < found.start - 0.35) found.node.currentTime = found.start;
    }

    function onEnded(event: Event) {
      const found = fromEvent(event);
      if (!found || !found.node.loop || found.start <= 0) return;
      found.node.currentTime = found.start;
      void found.node.play().catch(() => {});
    }

    document.addEventListener("play", onPlay, true);
    document.addEventListener("timeupdate", onTime, true);
    document.addEventListener("ended", onEnded, true);
    return () => {
      document.removeEventListener("play", onPlay, true);
      document.removeEventListener("timeupdate", onTime, true);
      document.removeEventListener("ended", onEnded, true);
    };
  }, [src]);

  return null;
}
