import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import { CardInvitePane, stillOnly } from "./CardInvitePane";
import { CARD_SLIDES } from "./card-preview";
import { claimLive, releaseLive } from "./one-live";

const HOVER_WAIT = 350;

type Props = {
  templateId: string;
  name: string;
};

export function TemplateCardPreview({ templateId, name }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const swipe = useRef({ x: 0, active: false, moved: false });
  const [slide, setSlide] = useState(0);
  const [live, setLive] = useState(false);
  const current = CARD_SLIDES[slide] ?? CARD_SLIDES[0];
  const last = CARD_SLIDES.length - 1;
  const hover = useRef(0);

  const stop = useCallback(() => {
    setLive(false);
    setSlide(0);
  }, []);

  useEffect(() => () => window.clearTimeout(hover.current), []);

  useEffect(() => {
    const node = root.current;
    if (!live || !node) return;
    claimLive(stop);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry && !entry.isIntersecting) stop();
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      releaseLive(stop);
    };
  }, [live, stop]);

  function go(next: number) {
    setLive(true);
    setSlide(Math.min(last, Math.max(0, next)));
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    swipe.current = { x: event.clientX, active: true, moved: false };
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!swipe.current.active) return;
    const delta = event.clientX - swipe.current.x;
    swipe.current.active = false;
    if (Math.abs(delta) < 36) return;
    swipe.current.moved = true;
    go(slide + (delta < 0 ? 1 : -1));
  }

  return (
    <div
      ref={root}
      className="ir-tpl-preview"
      onPointerMove={(event) => {
        // Scrolling a card under a resting mouse is not a hover.
        if (event.pointerType !== "mouse" || live || hover.current || !(event.movementX || event.movementY)) return;
        hover.current = window.setTimeout(() => {
          hover.current = 0;
          setLive(true);
        }, HOVER_WAIT);
      }}
      onPointerLeave={() => {
        window.clearTimeout(hover.current);
        hover.current = 0;
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        swipe.current.active = false;
      }}
    >
      <Link
        className="ir-tpl-open"
        to={`/template/${templateId}`}
        aria-label={`Open ${name}`}
        onClick={(event) => {
          if (!swipe.current.moved) return;
          event.preventDefault();
          swipe.current.moved = false;
        }}
      >
        <span className="ir-tpl-pair">
          <CardInvitePane key={`left-${live}`} templateId={templateId} scroll={current.left} live={live} />
          <CardInvitePane key={`right-${live}`} templateId={templateId} scroll={current.right} live={live} inside />
        </span>
      </Link>
      {live || stillOnly(templateId) ? null : (
        <button type="button" className="ir-tpl-play" aria-label={`Play ${name} preview`} onClick={() => setLive(true)}>
          <span aria-hidden="true">▶</span><b>Play</b>
        </button>
      )}
      <button
        type="button"
        className="ir-tpl-arrow is-prev"
        aria-label={`Previous ${name} preview`}
        disabled={slide === 0}
        onClick={() => go(slide - 1)}
      >
        ‹
      </button>
      <button
        type="button"
        className="ir-tpl-arrow is-next"
        aria-label={`Next ${name} preview`}
        disabled={slide === last}
        onClick={() => go(slide + 1)}
      >
        ›
      </button>
      <div className="ir-tpl-dots" role="tablist" aria-label={`${name} previews`}>
        {CARD_SLIDES.map((_, index) => (
          <button
            key={index}
            type="button"
            role="tab"
            aria-selected={index === slide}
            aria-label={`Preview ${index + 1} of ${CARD_SLIDES.length}`}
            className={index === slide ? "is-on" : undefined}
            onClick={() => go(index)}
          />
        ))}
      </div>
    </div>
  );
}
