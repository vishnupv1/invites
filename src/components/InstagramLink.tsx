import "./instagram-link.css";

export function InstagramLink({ className = "", icon = false }: { className?: string; icon?: boolean }) {
  return (
    <a className={className ? `ir-ig ${className}` : "ir-ig"} href="https://www.instagram.com/invitesready/" target="_blank" rel="noopener noreferrer">
      {icon ? (
        <>
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" />
          </svg>
          @invitesready
        </>
      ) : "Instagram · @invitesready"}
    </a>
  );
}
