export const DEFAULT_GOOGLE_ADS_ID = "AW-18497771629";
export const DEFAULT_GOOGLE_ADS_PURCHASE_LABEL = "qf7jCLO72M8dEO2wtvRE";

export function googleAdsId(raw?: string) {
  return String(raw ?? "").trim() || DEFAULT_GOOGLE_ADS_ID;
}

export function googleAdsPurchaseSendTo(adsId: string, label = DEFAULT_GOOGLE_ADS_PURCHASE_LABEL) {
  const id = adsId.trim();
  const conversion = label.trim();
  if (!id || !conversion) return "";
  return `${id}/${conversion}`;
}

export function adsPurchaseConversion(input: {
  adsId: string;
  value: number;
  currency?: string;
  transactionId?: string;
}) {
  const sendTo = googleAdsPurchaseSendTo(input.adsId);
  if (!sendTo) return null;
  if (!Number.isFinite(input.value) || input.value <= 0) return null;
  const payload: Record<string, string | number> = {
    send_to: sendTo,
    value: input.value,
    currency: input.currency?.trim() || "INR",
  };
  const transactionId = input.transactionId?.trim();
  if (transactionId) payload.transaction_id = transactionId;
  return payload;
}
