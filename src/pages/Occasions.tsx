import { Link } from "react-router-dom";
import { SiteFooter } from "../components/SiteFooter";
import { DesktopNav } from "../components/shell/DesktopNav";
import { IrApp } from "../components/shell/IrApp";
import { publishedTopics } from "../data/topics";
import "./legal.css";

export function Occasions() {
  const topics = publishedTopics();
  return (
    <IrApp>
      <DesktopNav />
      <div className="legal">
        <main>
          <h1>Invitations for every celebration</h1>
          <p className="legal-lede">
            Pick the occasion, then open a design. Free to design and preview. You pay once when you publish.
          </p>
          <ul>
            {topics.map((topic) => (
              <li key={topic.id}>
                <Link to={topic.path}>{topic.label}</Link>
                {" — "}
                {topic.description}
              </li>
            ))}
          </ul>
        </main>
        <SiteFooter variant="legal" />
      </div>
    </IrApp>
  );
}
