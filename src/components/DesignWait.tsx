import { Spinner } from "./Loader";
import "./design-wait.css";

/** A plain, quiet wait. It carries none of the site's own look, because guests see it before the invitation. */
export function DesignWait({ label = "Opening the invitation…" }: { label?: string }) {
  return (
    <div className="design-wait" role="status" aria-label={label}>
      <Spinner size="md" />
    </div>
  );
}
