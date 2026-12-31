import wedding from "../data/wedding-states.json" with { type: "json" };
import { parseArticle, type ArticleBlock, type ArticlePart } from "./blog-markdown.mjs";

const files = import.meta.glob("../../content/blog/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

export type { ArticleBlock, ArticlePart };

export type BlogPost = {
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

export type WeddingPlace = (typeof wedding.places)[number];

export const WEDDING_DATA = wedding;

export function loadBlogPosts(): BlogPost[] {
  return Object.entries(files)
    .map(([file, raw]) => {
      const slug = file.split("/").pop()?.replace(/\.md$/, "") ?? "";
      return parseArticle(slug, raw, "/blog");
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

export function blogBySlug(slug: string | undefined) {
  return loadBlogPosts().find((post) => post.slug === slug);
}

export function weddingPlaces() {
  return wedding.places;
}

export function weddingBySlug(slug: string | undefined) {
  return wedding.places.find((place) => place.slug === slug);
}

export function blogEntry(slug: string | undefined) {
  const post = blogBySlug(slug);
  if (post) return { kind: "post" as const, post };
  const place = weddingBySlug(slug);
  if (place) return { kind: "place" as const, place };
  return null;
}
