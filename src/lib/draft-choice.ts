type Side = { fields: object; editor?: { swatch?: string; receptionOn?: boolean; sections?: { id: string; on: boolean }[]; hidden?: object } | null };

function tidy(value: unknown): unknown {
  if (Array.isArray(value)) {
    const items = value.map(tidy);
    while (items.length && items[items.length - 1] === undefined) items.pop();
    return items.length ? items.map((item) => item ?? "") : undefined;
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value)
      .map(([key, item]) => [key, tidy(item)] as const)
      .filter(([, item]) => item !== undefined)
      .sort(([left], [right]) => (left < right ? -1 : 1));
    return entries.length ? Object.fromEntries(entries) : undefined;
  }
  return value === "" || value === null ? undefined : value;
}

/** Empty values and the order things were saved in do not make two drafts different. */
export function sameDraft(left: Side, right: Side) {
  return JSON.stringify(tidy([left.fields, left.editor ?? {}])) === JSON.stringify(tidy([right.fields, right.editor ?? {}]));
}

/** What to do with the draft on this device when the account already has one for the same design. */
export function draftDecision(local: Side, saved: Side, samples: Side[]) {
  if (sameDraft(local, saved)) return "saved";
  if (samples.some((sample) => sameDraft(local, sample))) return "saved";
  return "ask";
}
