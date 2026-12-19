export const WHATSAPP_SUPPORT_PHONE = "917510208562";

const DEFAULT_MESSAGE = "Hi, I need help with InvitesReady.";

export function whatsAppSupportHref(message = DEFAULT_MESSAGE) {
  return `https://wa.me/${WHATSAPP_SUPPORT_PHONE}?text=${encodeURIComponent(message)}`;
}

export function hideWhatsAppBubble(pathname: string) {
  return pathname.startsWith("/i/") || pathname.startsWith("/embed/") || pathname.startsWith("/open/");
}
