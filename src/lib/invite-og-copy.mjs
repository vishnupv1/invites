export function coverId(templateId) {
  return templateId === "baptism" ? "baptism2" : String(templateId || "");
}

export function formatInviteDate(value) {
  const date = String(value || "").trim();
  if (!date) return "";
  const parsed = new Date(/^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T00:00:00` : date);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export function inviteShareCopy(invite) {
  const fields = invite?.fields ?? {};
  const names = String(fields.names || invite?.names || "You're invited").trim();
  const when = formatInviteDate(fields.date);
  const venue = String(fields.venue || "").trim();
  const event = String(fields.event || "").trim();
  const christmas = invite?.templateId === "christmas" || invite?.templateId === "cabin" || invite?.templateId === "giftroom" || event === "christmas";
  const title = `${names} | InvitesReady`;
  const description = christmas
    ? String(fields.message || fields.title || "Open the Christmas wish.").trim()
    : [when, venue].filter(Boolean).join(" · ") || "Open the invitation and reply on the page.";
  return { title, description, names, when, venue };
}
