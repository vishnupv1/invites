export const DEFAULT_META_PIXEL_ID = "1134319392613426";

export function metaPixelId(raw?: string) {
  return String(raw ?? "").trim() || DEFAULT_META_PIXEL_ID;
}

export function metaPurchaseEvent(input: {
  value: number;
  currency?: string;
  transactionId?: string;
}) {
  if (!Number.isFinite(input.value) || input.value <= 0) return null;
  const event: { value: number; currency: string; eventId?: string } = {
    value: input.value,
    currency: input.currency?.trim() || "INR",
  };
  const eventId = input.transactionId?.trim();
  if (eventId) event.eventId = eventId;
  return event;
}
