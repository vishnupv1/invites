import type { TemplateShot } from "../types";

export type PhotoNote = { title: string; text: string; x?: number; y?: number; zoom?: number };
export type PhotoCrop = { x: number; y: number; zoom: number };

export function photoNotes(raw: string | undefined, shots: TemplateShot[]): PhotoNote[] {
  const saved = parseNotes(raw);
  return shots.map((shot, index) => {
    const row = saved[index];
    return {
      title: typeof row?.title === "string" ? row.title : shot.label,
      text: typeof row?.text === "string" ? row.text : shot.text ?? "",
      ...cropFields(row),
    };
  });
}

export function photoCrop(note: Partial<PhotoNote> | undefined): PhotoCrop {
  return cropOf(note);
}

export function photoCropAt(raw: string | undefined, index: number): PhotoCrop {
  return cropOf(parseNotes(raw)[index]);
}

export function notesJson(notes: PhotoNote[]) {
  return JSON.stringify(notes.map((item) => {
    const row: PhotoNote = { title: item.title, text: item.text };
    if (typeof item.x === "number" && item.x !== 50) row.x = Math.round(item.x);
    if (typeof item.y === "number" && item.y !== 50) row.y = Math.round(item.y);
    if (typeof item.zoom === "number" && item.zoom !== 1) row.zoom = Math.round(item.zoom * 100) / 100;
    return row;
  }));
}

/** Keep captions lined up with photographs when a slot is added or removed. */
export function spliceNotes(raw: string | undefined, shots: TemplateShot[], index: number, remove: number, insert?: PhotoNote) {
  const notes = photoNotes(raw, shots);
  if (insert) notes.splice(index, remove, insert);
  else notes.splice(index, remove);
  return notesJson(notes);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function cropOf(row: Partial<PhotoNote> | undefined): PhotoCrop {
  return {
    x: clamp(typeof row?.x === "number" && Number.isFinite(row.x) ? row.x : 50, 0, 100),
    y: clamp(typeof row?.y === "number" && Number.isFinite(row.y) ? row.y : 50, 0, 100),
    zoom: clamp(typeof row?.zoom === "number" && Number.isFinite(row.zoom) ? row.zoom : 1, 1, 2.5),
  };
}

function cropFields(row: Partial<PhotoNote> | undefined): Partial<PhotoCrop> {
  const crop = cropOf(row);
  const fields: Partial<PhotoCrop> = {};
  if (typeof row?.x === "number") fields.x = crop.x;
  if (typeof row?.y === "number") fields.y = crop.y;
  if (typeof row?.zoom === "number") fields.zoom = crop.zoom;
  return fields;
}

function parseNotes(raw: string | undefined): Partial<PhotoNote>[] {
  if (!raw?.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => (item && typeof item === "object" ? (item as Partial<PhotoNote>) : {}));
  } catch {
    return [];
  }
}
