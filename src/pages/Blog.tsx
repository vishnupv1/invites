import { useMemo, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { SiteFooter } from "../components/SiteFooter";
import { DesktopNav } from "../components/shell/DesktopNav";
import { IrApp } from "../components/shell/IrApp";
import pageCopy from "../data/page-copy.json" with { type: "json" };
import {
  blogEntry,
  loadBlogPosts,
  weddingPlaces,
  WEDDING_DATA,
  type ArticlePart,
  type WeddingPlace,
} from "../lib/blog";
import { NotFound } from "./Unauthorized";
import "./legal.css";
import "./blog.css";

const REGIONS = ["All", "North", "South", "East", "West", "Central", "Northeast", "Islands"] as const;

function Parts({ parts }: { parts: ArticlePart[] }) {
  return parts.map((part, index) => {
    if ("href" in part) {
      return part.href.startsWith("/")
        ? <Link key={index} to={part.href}>{part.label}</Link>
        : <a key={index} href={part.href}>{part.label}</a>;
    }
    return <span key={index}>{part.text}</span>;
  });
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <IrApp>
      <DesktopNav />
      <div className="legal blog">
        <main>{children}</main>
        <SiteFooter variant="legal" />
      </div>
    </IrApp>
  );
}

function pct(value: number | null | undefined) {
  return value == null ? "—" : `${value}%`;
}

function religionLine(place: WeddingPlace) {
  const bits = [
    `Hindu ${place.religion.hindu}%`,
    `Muslim ${place.religion.muslim}%`,
    `Christian ${place.religion.christian}%`,
  ];
  if ("sikh" in place.religion && place.religion.sikh) bits.push(`Sikh ${place.religion.sikh}%`);
  if ("buddhist" in place.religion && place.religion.buddhist) bits.push(`Buddhist ${place.religion.buddhist}%`);
  if ("jain" in place.religion && place.religion.jain) bits.push(`Jain ${place.religion.jain}%`);
  if ("other" in place.religion && place.religion.other) bits.push(`Other ${place.religion.other}%`);
  return bits.join(" · ");
}

function StateTable({ places }: { places: WeddingPlace[] }) {
  return (
    <div className="blog-table-wrap">
      <table className="legal-table">
        <thead>
          <tr>
            <th>Place</th>
            <th>Region</th>
            <th>Hindu</th>
            <th>Muslim</th>
            <th>Christian</th>
            <th>Married before 18</th>
          </tr>
        </thead>
        <tbody>
          {places.map((place) => (
            <tr key={place.id}>
              <td><Link to={`/blog/${place.slug}`}>{place.name}</Link></td>
              <td>{place.region}</td>
              <td>{pct(place.religion.hindu)}</td>
              <td>{pct(place.religion.muslim)}</td>
              <td>{pct(place.religion.christian)}</td>
              <td>{pct(place.marriedBefore18.nfhs5)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function BlogIndex() {
  const posts = loadBlogPosts().filter((post) => post.index);
  const places = weddingPlaces();
  const [region, setRegion] = useState<(typeof REGIONS)[number]>("All");
  const visible = useMemo(
    () => (region === "All" ? places : places.filter((place) => place.region === region)),
    [places, region],
  );
  return (
    <Frame>
      <nav aria-label="Breadcrumb"><Link to="/">Home</Link>{" › "}Blog</nav>
      <p className="blog-kicker">Indian weddings</p>
      <h1>Wedding notes by state</h1>
      {pageCopy.blog.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      <h2>Articles</h2>
      <ul className="blog-cards">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link to={post.path}>{post.title}</Link>
            <p>{post.description}</p>
          </li>
        ))}
      </ul>
      <h2>State and union territory data</h2>
      <p>
        Religion shares are from Census 2011. The last column is NFHS-5 (2019-21): women aged 20 to 24 married before 18.
        India overall was {WEDDING_DATA.india.marriedBefore18.nfhs5} percent.
      </p>
      <div className="blog-filters" role="group" aria-label="Filter by region">
        {REGIONS.map((item) => (
          <button key={item} type="button" className={region === item ? "is-on" : ""} onClick={() => setRegion(item)}>
            {item}
          </button>
        ))}
      </div>
      <StateTable places={visible} />
      <p className="blog-note">{WEDDING_DATA.sources.census} {WEDDING_DATA.sources.nfhs} {WEDDING_DATA.sources.law}</p>
    </Frame>
  );
}

function PlaceArticle({ place }: { place: WeddingPlace }) {
  return (
    <Frame>
      <nav aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        {" › "}
        <Link to="/blog">Blog</Link>
        {" › "}
        {place.name}
      </nav>
      <p className="blog-kicker">{place.kind === "ut" ? "Union territory" : "State"} · {place.region}</p>
      <h1>Weddings in {place.name}</h1>
      <p className="legal-lede">{place.lede}</p>
      <dl className="blog-facts">
        <div><dt>Capital</dt><dd>{place.capital}</dd></div>
        <div><dt>Languages</dt><dd>{place.languages.join(", ")}</dd></div>
        <div><dt>Wedding names</dt><dd>{place.weddingNames.join(", ")}</dd></div>
        <div><dt>Season</dt><dd>{place.season}</dd></div>
        <div><dt>Married before 18</dt><dd>{place.marriedBefore18.nfhs5}% NFHS-5</dd></div>
        <div><dt>NFHS-4</dt><dd>{place.marriedBefore18.nfhs4}%</dd></div>
      </dl>
      <h2>Census 2011 religion</h2>
      <p>{religionLine(place)}</p>
      <p className="blog-note">{place.religion.note}</p>
      <h2>NFHS-5 marriage before 18</h2>
      <p>
        Women aged 20 to 24: {place.marriedBefore18.nfhs5}% in NFHS-5, {place.marriedBefore18.nfhs4}% in NFHS-4.
        Urban {pct(place.marriedBefore18.urban)}, rural {pct(place.marriedBefore18.rural)}.
        The national NFHS-5 figure is {WEDDING_DATA.india.marriedBefore18.nfhs5}%.
      </p>
      <h2>Ceremonies</h2>
      <ul>
        {place.ceremonies.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <h2>Attire, food, and the invitation</h2>
      <p>{place.attire}</p>
      <p>{place.food}</p>
      <p>{place.invitation}</p>
      {place.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </section>
      ))}
      <h2>Related</h2>
      <ul>
        {place.related.map(([href, label]) => (
          <li key={href}><Link to={href}>{label}</Link></li>
        ))}
        <li><Link to="/blog/indian-weddings-by-state">Indian weddings by state</Link></li>
        <li><Link to="/blog">All wedding notes</Link></li>
      </ul>
      <p className="blog-note">{WEDDING_DATA.sources.census} {WEDDING_DATA.sources.nfhs} {WEDDING_DATA.sources.law}</p>
    </Frame>
  );
}

export function BlogArticle() {
  const { slug } = useParams();
  const entry = blogEntry(slug);
  if (!entry) return <NotFound />;
  if (entry.kind === "place") return <PlaceArticle place={entry.place} />;
  const post = entry.post;
  if (!post.index) return <NotFound />;
  return (
    <Frame>
      <nav aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        {" › "}
        <Link to="/blog">Blog</Link>
        {" › "}
        {post.title}
      </nav>
      <h1>{post.title}</h1>
      <p className="legal-lede">{post.description}</p>
      <p>{post.author} · <time dateTime={post.date}>{post.date}</time></p>
      {post.blocks.map((block, index) => {
        if (block.type === "h2") return <h2 key={index}>{block.text}</h2>;
        if (block.type === "h3") return <h3 key={index}>{block.text}</h3>;
        if (block.type === "ul" || block.type === "ol") {
          const List = block.type === "ol" ? "ol" : "ul";
          return (
            <List key={index}>
              {block.items.map((item, itemIndex) => <li key={itemIndex}><Parts parts={item} /></li>)}
            </List>
          );
        }
        if (block.type === "table") {
          return (
            <div className="blog-table-wrap" key={index}>
              <table className="legal-table">
                <thead>
                  <tr>{block.headers.map((header, headerIndex) => <th key={headerIndex}><Parts parts={header} /></th>)}</tr>
                </thead>
                <tbody>
                  {block.rows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((cell, cellIndex) => (
                        <td key={cellIndex}><Parts parts={cell} /></td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        return <p key={index}><Parts parts={block.parts} /></p>;
      })}
    </Frame>
  );
}
