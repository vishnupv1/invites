import defaults from "./custom-defaults.json" with { type: "json" };

export type StoryBeat = { year: string; title: string; text: string };
export type ProgrammeItem = { time: string; title: string; text: string; tamil?: string; kick?: string; note?: string; map?: string };
export type RoomItem = { label: string; name: string; text: string; note: string };
export type PersonItem = { name: string; role: string };
export type FactItem = { label: string; value: string };
export type FaqItem = { q: string; a: string };
export type WishItem = { text: string; by: string };

export type CustomPack = {
  story?: StoryBeat[];
  programme?: ProgrammeItem[];
  rooms?: RoomItem[];
  people?: PersonItem[];
  facts?: FactItem[];
  faqs?: FaqItem[];
  wishes?: WishItem[];
  sangeetName?: string | null;
  sangeetTime?: string;
  sangeetVenue?: string;
  caption?: string;
  instagram?: string;
  venueNote?: string;
  venuePhone?: string;
  bonfireName?: string | null;
  bonfireWhen?: string;
  bonfireVenue?: string;
  milkTitle?: string | null;
  ceremonyName?: string;
  receptionName?: string;
  hostsTamil?: string;
  inviteTamil?: string;
  tamilNote?: string;
  travelFrom?: string;
  travelKm?: string;
  airport?: string;
  stay?: string;
  gift?: string;
  /** Lotus Engagement gold title. Absent means shown. */
  titleArt?: boolean;
};

const DEFAULTS = defaults as Record<string, CustomPack>;

function mergeList<T extends object>(fallback: T[] | undefined, incoming: unknown): T[] | undefined {
  if (!Array.isArray(incoming)) return fallback?.map((item) => ({ ...item }));
  const shape = fallback?.[0];
  return incoming.map((item) => {
    const row = item && typeof item === "object" ? (item as Partial<T>) : {};
    const empty = shape
      ? (Object.fromEntries(Object.keys(shape).map((key) => [key, ""])) as T)
      : ({} as T);
    return { ...empty, ...row };
  });
}

export function eventName(lines: string | undefined, key: "ceremonyName" | "receptionName", fallback: string) {
  if (!lines?.trim() || lines.trim().startsWith("[")) return fallback;
  try {
    const parsed = JSON.parse(lines) as Record<string, unknown>;
    const value = parsed?.[key];
    return typeof value === "string" && value.trim() ? value.trim() : fallback;
  } catch {
    return fallback;
  }
}

export function titleArtOn(lines: string | undefined) {
  if (!lines?.trim() || lines.trim().startsWith("[")) return true;
  try {
    const parsed = JSON.parse(lines) as { titleArt?: unknown };
    return parsed.titleArt !== false;
  } catch {
    return true;
  }
}

export function withTitleArt(lines: string | undefined, on: boolean) {
  let parsed: Record<string, unknown> = {};
  if (lines?.trim() && !lines.trim().startsWith("[")) {
    try {
      const current = JSON.parse(lines) as unknown;
      if (current && typeof current === "object" && !Array.isArray(current)) parsed = { ...(current as Record<string, unknown>) };
    } catch {
      parsed = {};
    }
  }
  if (on) delete parsed.titleArt;
  else parsed.titleArt = false;
  return JSON.stringify(parsed);
}

export function withEventName(lines: string | undefined, key: "ceremonyName" | "receptionName", value: string) {
  let parsed: Record<string, unknown> = {};
  if (lines?.trim() && !lines.trim().startsWith("[")) {
    try {
      const current = JSON.parse(lines) as unknown;
      if (current && typeof current === "object" && !Array.isArray(current)) parsed = current as Record<string, unknown>;
    } catch {
      parsed = {};
    }
  }
  return JSON.stringify({ ...parsed, [key]: value });
}

export function packOf(id: string, lines: string | undefined): CustomPack {
  const base = DEFAULTS[id];
  if (!base) return {};
  if (!lines?.trim() || lines.trim().startsWith("[")) {
    return {
      ...base,
      story: base.story?.map((item) => ({ ...item })),
      programme: base.programme?.map((item) => ({ ...item })),
      rooms: base.rooms?.map((item) => ({ ...item })),
      people: base.people?.map((item) => ({ ...item })),
      facts: base.facts?.map((item) => ({ ...item })),
      faqs: base.faqs?.map((item) => ({ ...item })),
      wishes: base.wishes?.map((item) => ({ ...item })),
    };
  }
  try {
    const parsed = JSON.parse(lines) as CustomPack;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return packOf(id, "");
    return {
      ...base,
      ...parsed,
      story: mergeList(base.story, parsed.story),
      programme: mergeList(base.programme, parsed.programme),
      rooms: mergeList(base.rooms, parsed.rooms),
      people: mergeList(base.people, parsed.people),
      facts: mergeList(base.facts, parsed.facts),
      faqs: mergeList(base.faqs, parsed.faqs),
      wishes: mergeList(base.wishes, parsed.wishes),
    };
  } catch {
    return packOf(id, "");
  }
}

export function linesFor(id: string) {
  return DEFAULTS[id] ? JSON.stringify(DEFAULTS[id]) : "";
}
