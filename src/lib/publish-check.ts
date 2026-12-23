import { isWishTemplate, sampleFor, usesField } from "../data/templates";
import type { InviteFields, Template } from "../types";

export type PublishCheck = {
  ok: boolean;
  text: string;
  tab: "Details" | "Functions" | "Design" | "RSVP";
};

function filled(value: string | undefined) {
  return Boolean(value?.trim());
}

function same(a: string | undefined, b: string | undefined) {
  return (a ?? "").trim().toLowerCase() === (b ?? "").trim().toLowerCase();
}

export function publishChecks(template: Template, fields: InviteFields): PublishCheck[] {
  const sample = sampleFor(template, fields.event);
  const photos = (fields.photos ?? []).filter((item) => item.trim());
  const wantsPhoto = template.asks.photos > 0;
  const checks: PublishCheck[] = [
    {
      ok: filled(fields.names) && !same(fields.names, sample.names),
      text: isWishTemplate(template) ? "Your name, not the sample name" : "Your names, not the sample names",
      tab: "Details",
    },
  ];
  if (usesField(template, "date")) {
    checks.push({
      ok: filled(fields.date),
      text: "A date for the celebration",
      tab: "Functions",
    });
  }
  if (template.meta.components.some((item) => item.id === "ceremony")) {
    checks.push({
      ok: filled(fields.venue) && !same(fields.venue, sample.venue),
      text: "A real venue, not the sample venue",
      tab: "Functions",
    });
  }
  if (wantsPhoto) {
    checks.push({
      ok: photos.length > 0,
      text: "A photo added, or continue without one after you check the preview",
      tab: "Design",
    });
  }
  if (template.meta.components.some((item) => item.id === "rsvp")) {
    checks.push({
      ok: filled(fields.rsvpBy),
      text: "A reply-by date",
      tab: "RSVP",
    });
  }
  return checks;
}

export function missingChecks(template: Template, fields: InviteFields) {
  return publishChecks(template, fields).filter((item) => !item.ok);
}
