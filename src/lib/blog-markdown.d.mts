export type ArticlePart = { text: string } | { href: string; label: string };

export type ArticleBlock =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; parts: ArticlePart[] }
  | { type: "ul"; items: ArticlePart[][] }
  | { type: "ol"; items: ArticlePart[][] }
  | { type: "table"; headers: ArticlePart[][]; rows: ArticlePart[][][] };

export type ParsedArticle = {
  slug: string;
  path: string;
  title: string;
  seoTitle: string;
  description: string;
  date: string;
  author: string;
  index: boolean;
  blocks: ArticleBlock[];
};

export function parseArticle(slug: string, raw: string, basePath: string): ParsedArticle;
