import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { listTemplates } from "../api";
import { SiteFooter } from "../components/SiteFooter";
import { DesktopNav } from "../components/shell/DesktopNav";
import { IrApp } from "../components/shell/IrApp";
import { TemplateCard } from "../components/shell/TemplateCard";
import { EVENTS } from "../data/events";
import { TEMPLATES, withCatalogMeta } from "../data/templates";
import { trackTemplatePreview } from "../lib/analytics";
import type { EventId, Template } from "../types";
import "./shell-browse.css";

const OCCASION_LABEL: Partial<Record<EventId, string>> = {
  marriage: "Wedding",
};

export function BrowsePage() {
  const { id: routeId } = useParams();
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState<Template[]>(TEMPLATES);
  const [ready, setReady] = useState(false);
  const [occasion, setOccasion] = useState<EventId | "all">("all");
  const [price, setPrice] = useState<"any" | "under100">("any");
  const [sort, setSort] = useState<"new" | "lo" | "hi">("new");
  const [query, setQuery] = useState("");

  useEffect(() => {
    listTemplates()
      .then((rows) => setCatalog(rows.map(withCatalogMeta)))
      .catch(() => setCatalog(TEMPLATES))
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready || !routeId) return;
    const match = catalog.find((item) => item.id === routeId);
    if (!match) {
      navigate("/browse", { replace: true });
      return;
    }
    trackTemplatePreview(match);
  }, [ready, routeId, catalog, navigate]);

  const occasions = useMemo(() => {
    return EVENTS.filter((event) => catalog.some((item) => item.events.includes(event.id)));
  }, [catalog]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = catalog.filter((template) => {
      const occasionOk = occasion === "all" || template.events.includes(occasion);
      const priceOk = price === "any" || template.price < 100;
      const textOk = !q || template.name.toLowerCase().includes(q) || template.description.toLowerCase().includes(q);
      return occasionOk && priceOk && textOk;
    });
    if (sort === "lo") return [...rows].sort((a, b) => a.price - b.price);
    if (sort === "hi") return [...rows].sort((a, b) => b.price - a.price);
    return rows;
  }, [catalog, occasion, query, price, sort]);

  const occasionCount = (id: EventId | "all") => (
    id === "all" ? catalog.length : catalog.filter((item) => item.events.includes(id)).length
  );

  return (
    <IrApp>
      <div className="ir-browse">
        <DesktopNav />
        <div className="ir-browse-head">
          <p className="ir-overline">Collection</p>
          <div className="ir-browse-title">
            <h1>Invitation templates <span>{catalog.length}</span></h1>
            <p>Open any design before you start. Filter by occasion, then tap a card.</p>
          </div>
          <div className="ir-browse-tools">
            <label className="ir-browse-query">
              <span className="ir-overline">Search</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name or style" />
            </label>
            <label className="ir-browse-query">
              <span className="ir-overline">Price</span>
              <select value={price} onChange={(event) => setPrice(event.target.value as "any" | "under100")}>
                <option value="any">Any price</option>
                <option value="under100">Under ₹100</option>
              </select>
            </label>
            <label className="ir-browse-query">
              <span className="ir-overline">Sort</span>
              <select value={sort} onChange={(event) => setSort(event.target.value as "new" | "lo" | "hi")}>
                <option value="new">Newest</option>
                <option value="lo">Price: low to high</option>
                <option value="hi">Price: high to low</option>
              </select>
            </label>
          </div>
          <div className="ir-browse-tabs" role="tablist" aria-label="Occasion">
            <button type="button" role="tab" aria-selected={occasion === "all"} className={occasion === "all" ? "is-on" : ""} onClick={() => setOccasion("all")}>
              All {occasionCount("all")}
            </button>
            {occasions.map((event) => (
              <button
                key={event.id}
                type="button"
                role="tab"
                aria-selected={occasion === event.id}
                className={occasion === event.id ? "is-on" : ""}
                onClick={() => setOccasion(event.id)}
              >
                {OCCASION_LABEL[event.id] ?? event.label} {occasionCount(event.id)}
              </button>
            ))}
          </div>
        </div>

        <div className="ir-tpl-grid ir-browse-grid">
          {visible.map((template) => (
            <TemplateCard key={template.id} template={template} current={template.id === routeId} />
          ))}
          {ready && visible.length === 0 ? <p className="ir-browse-empty">No templates in this filter.</p> : null}
        </div>
        <SiteFooter />
      </div>
    </IrApp>
  );
}
