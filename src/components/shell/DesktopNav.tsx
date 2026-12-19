import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSession } from "../../session";
import { Logo } from "./Logo";

type NavLink = { href: string; label: string };

const LINKS: NavLink[] = [
  { href: "/browse", label: "Templates" },
  { href: "/how", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
];

type Props = {
  tone?: "paper" | "emerald" | "burgundy";
  links?: NavLink[];
};

function linkOn(href: string, path: string) {
  if (href === "/browse") return path === "/browse" || path.startsWith("/browse/") || path === "/templates";
  return path === href;
}

function signInHref(pathname: string, search: string, hash: string) {
  const next = `${pathname}${search}${hash}`;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/login")) return { pathname: "/login" };
  return { pathname: "/login", search: `?next=${encodeURIComponent(next)}` };
}

export function DesktopNav({ tone = "paper", links = LINKS }: Props) {
  const { pathname, search, hash } = useLocation();
  const { signedIn, host } = useSession();
  const [open, setOpen] = useState(false);
  const admin = signedIn && host?.admin;
  const dark = tone === "emerald" || tone === "burgundy";
  const accountHref = admin ? "/admin" : signedIn ? "/studio" : signInHref(pathname, search, hash);
  const accountLabel = admin ? "Admin" : signedIn ? "Dashboard" : "Sign in";
  const closeMenu = () => setOpen(false);

  return (
    <header className={`ir-nav${dark ? " is-burgundy" : ""}${open ? " is-open" : ""}`}>
      <Logo tone={dark ? "cream" : "ink"} to={admin ? "/admin" : "/"} />
      {admin ? null : (
        <nav className="ir-nav-links" aria-label="Primary">
          {links.map((link) => (
            <Link key={link.href} className={linkOn(link.href, pathname) ? "is-on" : ""} to={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
      )}
      <div className="ir-nav-actions">
        <Link className="ir-nav-signin" to={accountHref}>
          {accountLabel}
        </Link>
        {admin ? null : (
          <Link className="ir-nav-try" to="/browse">
            Explore designs
          </Link>
        )}
        {admin ? null : (
          <button
            className="ir-nav-menu"
            type="button"
            aria-expanded={open}
            aria-controls="ir-nav-drawer"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <span />
            <span />
          </button>
        )}
      </div>
      {admin || !open ? null : (
        <nav className="ir-nav-drawer" id="ir-nav-drawer" aria-label="Mobile">
          {links.map((link) => (
            <Link key={link.href} className={linkOn(link.href, pathname) ? "is-on" : ""} to={link.href} onClick={closeMenu}>
              {link.label}
            </Link>
          ))}
          <Link to={accountHref} onClick={closeMenu}>{accountLabel}</Link>
          <Link className="ir-nav-try" to="/browse" onClick={closeMenu}>Explore designs</Link>
        </nav>
      )}
    </header>
  );
}
