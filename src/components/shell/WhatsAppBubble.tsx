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
      <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10 10 0 0 0 4.65 1.18h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.76 14.15c-.24.68-1.4 1.25-1.94 1.33-.5.07-1.12.1-1.81-.11-.41-.13-.95-.31-1.63-.61-2.87-1.24-4.74-4.13-4.88-4.32-.14-.19-1.16-1.54-1.16-2.94s.73-2.08 1-2.37c.24-.27.64-.39.86-.39.21 0 .43 0 .62.01.2.01.46-.07.72.55.27.64.91 2.22.99 2.38.08.16.13.35.03.56-.1.21-.16.34-.31.53-.16.18-.33.41-.47.55-.16.16-.32.33-.14.64.19.31.83 1.37 1.78 2.22 1.22 1.09 2.25 1.43 2.57 1.59.31.16.5.13.68-.08.19-.21.76-.88.96-1.18.2-.31.41-.25.68-.15.28.1 1.75.82 2.05.97.3.15.5.22.57.34.08.13.08.73-.16 1.41z" />
      </svg>
    </a>
  );
}
