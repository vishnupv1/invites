export function guestInviteUrl(code: string, campaign?: string) {
  const url = new URL(`/i/${code}`, window.location.origin);
  url.searchParams.set("utm_source", "whatsapp");
  url.searchParams.set("utm_medium", "guest_invite");
  if (campaign) url.searchParams.set("utm_campaign", campaign);
  return url.toString();
}

function referralParams(templateId?: string) {
  const params = new URLSearchParams({
    utm_source: "whatsapp",
    utm_medium: "guest_invite",
    utm_campaign: "referral",
  });
  if (templateId) params.set("utm_content", templateId);
  return params;
}

/** Guest referral → that template’s editor. */
export function madeWithHref(templateId?: string) {
  const params = referralParams(templateId);
  if (!templateId) return `/browse?${params.toString()}`;
  params.set("fresh", "1");
  return `/create/${templateId}?${params.toString()}`;
}

export function guestCtaHref(templateId?: string) {
  return madeWithHref(templateId);
}

export function viewInvitePath(code: string) {
  return `/i/${code}`;
}

export function viewInviteUrl(code: string) {
  return `${window.location.origin}/i/${code}`;
}

export function inviteShareImageUrl(code: string) {
  return `/og/i/${encodeURIComponent(code)}.jpg`;
}

export function inviteCodeFromLink(link: string) {
  try {
    const path = new URL(link, window.location.origin).pathname;
    return path.match(/^\/i\/([^/]+)$/)?.[1] ?? "";
  } catch {
    return "";
  }
}

export function whatsAppShareHref(url: string) {
  return `https://wa.me/?text=${encodeURIComponent(`You're invited: ${url}`)}`;
}
