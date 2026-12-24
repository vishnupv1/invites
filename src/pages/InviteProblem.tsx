import { Link } from "react-router-dom";
import { DesktopNav } from "../components/shell/DesktopNav";
import { IrApp } from "../components/shell/IrApp";
import "../components/design-wait.css";
import "./legal.css";

export function InviteProblem({ kind, onRetry }: { kind: "incomplete" | "missing" | "failed"; onRetry: () => void }) {
  if (kind === "failed") {
    return (
      <main className="design-failed">
        <p role="alert">We couldn’t reach your invitation just now. Your link is fine. Please try again in a moment.</p>
        <button type="button" onClick={onRetry}>Try again</button>
      </main>
    );
  }
  return (
    <IrApp>
      <DesktopNav />
      <div className="legal">
        <main>
          <h1>{kind === "incomplete" ? "This invitation link is incomplete." : "We couldn’t find that invitation."}</h1>
          <p className="legal-lede">{kind === "missing" ? "Check the link, or ask the host to send it again." : "Check the link and try again."}</p>
          <div className="legal-actions">
            <Link className="legal-go" to="/">Back to home</Link>
          </div>
        </main>
      </div>
    </IrApp>
  );
}
