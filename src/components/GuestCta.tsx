import { Link } from "react-router-dom";
import { trackGuestCtaClick } from "../lib/analytics";
import { guestCtaHref } from "../lib/share";
import { useSession } from "../session";
import "./guest-cta.css";

export function GuestCta({ templateName, templateId }: { templateName?: string; templateId?: string }) {
  const { host } = useSession();
  if (host?.admin) return null;
  return (
    <aside className="guest-cta">
      <p>Loved this invitation?</p>
      <Link to={guestCtaHref(templateId)} onClick={() => trackGuestCtaClick(templateName)}>
        Make yours →
      </Link>
    </aside>
  );
}
