import { useEffect, useRef, useState } from "react";
import { fallbackCover } from "../../lib/cover";
import { CARD_STAGE_HEIGHT, CARD_STAGE_WIDTH, watchInviteScroll } from "./card-preview";

type Props = {
  templateId: string;
  scroll: number;
  live: boolean;
};

function embedReady(iframe: HTMLIFrameElement | null) {
  const href = iframe?.contentDocument?.defaultView?.location?.href ?? "";
  return href.includes("/embed/");
}

export function CardInvitePane({ templateId, scroll, live }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [scale, setScale] = useState(0);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(0);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const update = () => setScale(node.clientWidth / CARD_STAGE_WIDTH || 0);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!live || !embedReady(frame.current)) return;
    setReady(true);
  }, [live, scale, templateId]);

  useEffect(() => {
    const iframe = frame.current;
    if (!iframe || !ready) return;
    return watchInviteScroll(iframe, scroll);
  }, [ready, loaded, scroll, templateId]);

  function onLoad() {
    if (!embedReady(frame.current)) return;
    setReady(true);
    setLoaded((value) => value + 1);
  }

  const walkStill = templateId === "cabin" || templateId === "giftroom";

  return (
    <div ref={root} className="ir-tpl-pane">
      <img src={fallbackCover(templateId)} alt="" />
      {live && scale > 0 && !walkStill ? (
        <iframe
          ref={frame}
          title=""
          src={`/embed/${templateId}?still`}
          tabIndex={-1}
          onLoad={onLoad}
          style={{
            width: CARD_STAGE_WIDTH,
            height: CARD_STAGE_HEIGHT,
            transform: `scale(${scale})`,
            opacity: ready ? 1 : 0,
          }}
        />
      ) : null}
    </div>
  );
}
