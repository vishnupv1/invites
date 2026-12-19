import { Link } from "react-router-dom";
import { SiteFooter } from "../components/SiteFooter";
import { DesktopNav } from "../components/shell/DesktopNav";
import { IrApp } from "../components/shell/IrApp";
import { PRICE_LINE, PRICE_RANGE } from "../lib/price-copy";
import "./legal.css";

export function Pricing() {
  return (
    <IrApp>
      <DesktopNav />
      <div className="legal">
        <main>
          <h1>Pay once, only when you publish</h1>
          <p className="legal-lede">{PRICE_LINE}</p>
          <table className="legal-table">
            <thead>
              <tr>
                <th>What</th>
                <th>Cost</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Design, preview, save drafts</td>
                <td>Free</td>
              </tr>
              <tr>
                <td>Publish a design</td>
                <td>{PRICE_RANGE}, once</td>
              </tr>
              <tr>
                <td>Edits after publishing</td>
                <td>Free</td>
              </tr>
              <tr>
                <td>Guests opening and replying</td>
                <td>Free</td>
              </tr>
            </tbody>
          </table>
          <p>
            Refunds within 7 days if you have not published. See the <Link to="/refunds">refund policy</Link>.
          </p>
          <p>
            <Link to="/browse">Browse templates</Link>
          </p>
        </main>
        <SiteFooter variant="legal" />
      </div>
    </IrApp>
  );
}
