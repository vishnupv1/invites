import { useLocation } from "react-router-dom";
import { hideWhatsAppBubble, whatsAppSupportHref } from "../../lib/whatsapp-support";
import "./whatsapp-bubble.css";

export function WhatsAppBubble() {
  const { pathname } = useLocation();
  if (window.parent !== window || hideWhatsAppBubble(pathname)) return null;

  return (
    <a
      className="wa-bubble"
      href={whatsAppSupportHref()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with InvitesReady on WhatsApp"
    >
      <img src="/whatsapp.png" alt="" width={56} height={56} />
    </a>
  );
}
