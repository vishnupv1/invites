import { useEffect, useRef, useState } from "react";
import { fallbackCover } from "../../lib/cover";
import type { Template } from "../../types";

const PHONE_WIDTH = 390;

export function PlayingInvite({ template }: { template: Template }) {
  const root = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const update = () => setScale(node.clientWidth / PHONE_WIDTH || 0);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const card = node.closest("a, article, [role='button']") ?? node.parentElement;
    if (!card) return;
    const enter = () => setHover(true);
    const leave = () => setHover(false);
    card.addEventListener("mouseenter", enter);
    card.addEventListener("mouseleave", leave);
    return () => {
      card.removeEventListener("mouseenter", enter);
      card.removeEventListener("mouseleave", leave);
    };
  }, []);

  return (
    <div ref={root} className="ir-play" aria-hidden="true">
      {hover && scale > 0 ? (
        <iframe
          title=""
          src={`/embed/${template.id}`}
          tabIndex={-1}
          style={{ transform: `scale(${scale})` }}
        />
      ) : (
        <img
          src={fallbackCover(template.id)}
          alt=""
          onError={(event) => {
            event.currentTarget.style.visibility = "hidden";
          }}
        />
      )}
    </div>
  );
}
