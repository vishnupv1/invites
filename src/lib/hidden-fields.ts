import type { InviteFields } from "../types";

export type HiddenFields = Partial<Pick<InviteFields, "dress" | "photos" | "message" | "audio" | "receptionTime" | "receptionVenue" | "receptionAddress">>;

const SECTION: Record<keyof HiddenFields, string> = {
  dress: "dress",
  photos: "gallery",
  message: "message",
  audio: "music",
  receptionTime: "reception",
  receptionVenue: "reception",
  receptionAddress: "reception",
};

/**
 * Splits what a host typed into what guests may see and what belongs to a section that is switched off.
 * The second part is saved with the editor settings, which only the host can read. It never joins the public fields.
 */
export function splitFields(draft: InviteFields, isOn: (section: string) => boolean) {
  const shown: InviteFields = { ...draft };
  const hidden: HiddenFields = {};
  for (const key of Object.keys(SECTION) as (keyof HiddenFields)[]) {
    if (isOn(SECTION[key])) continue;
    if (key === "photos") {
      if (draft.photos?.some(Boolean)) hidden.photos = draft.photos;
      shown.photos = [];
    } else {
      if (draft[key]) hidden[key] = draft[key];
      shown[key] = "";
    }
  }
  return { shown, hidden };
}
