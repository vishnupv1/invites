import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import type { PhotoCrop } from "../data/photos";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function PhotoAdjust({
  src,
  crop,
  place,
  onChange,
}: {
  src: string;
  crop: PhotoCrop;
  place: string;
  onChange: (crop: PhotoCrop) => void;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const moved = crop.x !== 50 || crop.y !== 50 || crop.zoom !== 1;

  function nudge(x: number, y: number) {
    onChange({ ...crop, x: clamp(crop.x + x, 0, 100), y: clamp(crop.y + y, 0, 100) });
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    const photo = frameRef.current?.querySelector(".ed-adjust-photo");
    const box = photo?.getBoundingClientRect();
    const node = event.currentTarget;
    if (!box) return;
    const width = box.width;
    const height = box.height;
    const origin = { x: event.clientX, y: event.clientY, crop };
    try {
      node.setPointerCapture(event.pointerId);
    } catch {
      /* A drag still tracks the pointer if capture is unavailable. */
    }
    function onMove(move: PointerEvent) {
      const dx = ((move.clientX - origin.x) / width) * 100;
      const dy = ((move.clientY - origin.y) / height) * 100;
      onChange({
        x: clamp(origin.crop.x - dx / origin.crop.zoom, 0, 100),
        y: clamp(origin.crop.y - dy / origin.crop.zoom, 0, 100),
        zoom: origin.crop.zoom,
      });
    }
    function onUp(up: PointerEvent) {
      if (node.hasPointerCapture(up.pointerId)) node.releasePointerCapture(up.pointerId);
      node.removeEventListener("pointermove", onMove);
      node.removeEventListener("pointerup", onUp);
      node.removeEventListener("pointercancel", onUp);
    }
    node.addEventListener("pointermove", onMove);
    node.addEventListener("pointerup", onUp);
    node.addEventListener("pointercancel", onUp);
  }

  return (
    <div className="ed-adjust">
      <p>{place}. Drag the photo, then zoom.</p>
      <div
        className="ed-adjust-frame"
        ref={frameRef}
        onPointerDown={onPointerDown}
        role="slider"
        tabIndex={0}
        aria-label={`Place this photo. ${place}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(crop.x)}
        aria-valuetext={`${Math.round(crop.x)}% across, ${Math.round(crop.y)}% down`}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") nudge(-2, 0);
          if (event.key === "ArrowRight") nudge(2, 0);
          if (event.key === "ArrowUp") nudge(0, -2);
          if (event.key === "ArrowDown") nudge(0, 2);
        }}
      >
        <div className="ed-adjust-photo">
          <img
            src={src}
            alt=""
            draggable={false}
            style={{
              objectPosition: `${crop.x}% ${crop.y}%`,
              transform: crop.zoom > 1 ? `scale(${crop.zoom})` : undefined,
              transformOrigin: `${crop.x}% ${crop.y}%`,
            }}
          />
        </div>
        <img className="ed-adjust-art" src="/lotus-engage/frame.webp" alt="" draggable={false} />
      </div>
      <label className="ed-adjust-zoom">
        <span>Zoom</span>
        <input
          type="range"
          min={1}
          max={2.5}
          step={0.05}
          value={crop.zoom}
          aria-label={`Zoom. ${place}`}
          onChange={(event) => onChange({ ...crop, zoom: Number(event.target.value) })}
        />
      </label>
      {moved ? (
        <button type="button" className="ed-adjust-reset" onClick={() => onChange({ x: 50, y: 50, zoom: 1 })}>
          Reset crop
        </button>
      ) : null}
    </div>
  );
}
