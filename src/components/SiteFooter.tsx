import { Link } from "react-router-dom";
import { loadGuides } from "../lib/guides";
import { publishedTopics } from "../data/topics";

const SITE = [
  ["/browse", "Templates"],
  ["/how", "How it works"],
  ["/pricing", "Pricing"],
  ["/faq", "Questions"],
  ["/occasions", "Celebrations"],
  ["/blog", "Blog"],
  ["/feedback", "Feedback"],
  ["/contact", "Contact"],
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
  ["/refunds", "Refunds"],
] as const;

export function SiteFooter({ variant = "home" }: { variant?: "home" | "legal" }) {
  const occasions = publishedTopics();
  const guidesReady = loadGuides().some((guide) => guide.index && !guide.description.toLowerCase().includes("still to write"));
  const links = guidesReady ? [...SITE.slice(0, 4), ["/guides", "Guides"] as const, ...SITE.slice(4)] : SITE;
  return (
    <footer className={variant === "home" ? "ir-home-foot" : undefined}>
      <nav aria-label="Celebrations">
        {occasions.map((topic) => (
          <Link key={topic.id} to={topic.path}>{topic.label}</Link>
        ))}
      </nav>
      <nav aria-label={variant === "legal" ? "Footer" : "InvitesReady"}>
        {links.map(([href, label]) => (
          <Link key={href} to={href}>{label}</Link>
        ))}
      </nav>
      {variant === "legal" ? <small>© 2026 InvitesReady.com</small> : null}
    </footer>
  );
}
