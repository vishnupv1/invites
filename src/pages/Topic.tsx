import { Link, Navigate, useLocation } from "react-router-dom";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { OccasionArticle } from "../components/OccasionArticle";
import { getTemplate, sampleFor, designCtaLabel, compareTemplatesNewestFirst } from "../data/templates";
import { topicByPath, TOPICS } from "../data/topics";
import { InlandInvite } from "../components/InlandInvite";
import { TemplateCard } from "../components/shell/TemplateCard";

export function Topic() {
  const { pathname } = useLocation();
  const topic = topicByPath(pathname);
  if (!topic) return <Navigate to="/browse" replace />;

  const templates = topic.templates.map((id) => getTemplate(id)).filter((item) => item != null).sort(compareTemplatesNewestFirst);
  const related = topic.related.map((path) => TOPICS.find((item) => item.path === path)).filter((item) => item != null);
  const parent = topic.path !== "/wedding" && topic.related.includes("/wedding")
    ? TOPICS.find((item) => item.path === "/wedding")
    : undefined;
  const crumbs = [
    { label: "Home", to: "/" },
    ...(parent ? [{ label: parent.label, to: parent.path }] : []),
    { label: topic.label },
  ];
  return (
    <section className="shop">
      <Breadcrumbs items={crumbs} separator="›" />
      <div className="section-head topic-head">
        <div>
          <h1>{topic.heading}</h1>
          <p className="topic-lead">{topic.lead}</p>
        </div>
      </div>
      {topic.id === "birthday" && templates[0] ? (
        <div className="topic-demo">
          <InlandInvite fields={sampleFor(templates[0], "birthday")} demo autoOpen />
          <Link className="solid" to={`/create/${templates[0].id}?fresh=1`}>{designCtaLabel(templates[0])}</Link>
        </div>
      ) : null}
      {related.length ? (
        <nav className="topic-links" aria-label="Related celebrations">
          {related.map((item) => (
            <Link key={item.id} to={item.path}>{item.heading}</Link>
          ))}
        </nav>
      ) : null}
      <div className="ir-tpl-grid">
        {templates.map((template) => (
          <TemplateCard key={template.id} template={template} />
        ))}
      </div>
      <OccasionArticle id={topic.id} />
    </section>
  );
}
