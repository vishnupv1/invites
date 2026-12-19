import { Link } from "react-router-dom";
import { useFavs } from "../../lib/favorites";
import { isMultiFunction, occasionLabel } from "../../lib/multi-function";
import { formatPrice, isRecentTemplate } from "../../data/templates";
import type { Template } from "../../types";
import { FavoriteHeart } from "../FavoriteHeart";
import { TemplateCardPreview } from "./TemplateCardPreview";
import "./template-card.css";

type Props = {
  template: Template;
  current?: boolean;
};

function descriptor(template: Template) {
  return template.description.trim() || template.tagline;
}

function categoryLabel(template: Template) {
  const tag = template.tagline.trim();
  return tag || occasionLabel(template);
}

function badgeFor(template: Template) {
  if (isRecentTemplate(template.id)) return "New";
  if (isMultiFunction(template)) return "Multi-function";
  return "";
}

export function TemplateCard({ template, current = false }: Props) {
  const { favs, toggle } = useFavs();
  const badge = badgeFor(template);
  const liked = favs.includes(template.id);

  return (
    <article className={`ir-tpl-card${current ? " is-current" : ""}`}>
      <div className="ir-tpl-shot">
        <TemplateCardPreview key={template.id} templateId={template.id} name={template.name} />
        {badge ? <span className="ir-tpl-badge">{badge}</span> : null}
        <FavoriteHeart
          className="overlay"
          liked={liked}
          name={template.name}
          onClick={() => toggle(template.id)}
        />
      </div>
      <Link className="ir-tpl-copy" to={`/template/${template.id}`}>
        <span className="ir-tpl-name">{template.name}</span>
        <span className="ir-tpl-price">{formatPrice(template)}</span>
        <span className="ir-tpl-cat">{categoryLabel(template)}</span>
        <span className="ir-tpl-desc">{descriptor(template)}</span>
      </Link>
    </article>
  );
}
