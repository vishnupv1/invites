function inline(text) {
  const parts = [];
  const pattern = /\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index) });
    parts.push({ href: match[2], label: match[1] });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}

function cells(line) {
  return line
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => inline(cell.trim()));
}

function isDivider(line) {
  return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line);
}

export function parseArticle(slug, raw, basePath) {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`Article ${slug} is missing frontmatter`);
  const meta = {};
  for (const line of match[1].split("\n")) {
    const cut = line.indexOf(":");
    if (cut < 0) continue;
    const key = line.slice(0, cut).trim();
    const value = line.slice(cut + 1).trim();
    meta[key] = value === "false" ? false : value === "true" ? true : value;
  }
  const blocks = [];
  let list = null;
  let table = null;
  const flushList = () => {
    if (!list) return;
    blocks.push(list);
    list = null;
  };
  const flushTable = () => {
    if (!table) return;
    blocks.push(table);
    table = null;
  };
  const flush = () => {
    flushList();
    flushTable();
  };
  const lines = match[2].replace(/^\n+/, "").split("\n");
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.trim()) {
      flush();
      continue;
    }
    if (line.startsWith("### ")) {
      flush();
      blocks.push({ type: "h3", text: line.slice(4).trim() });
      continue;
    }
    if (line.startsWith("## ")) {
      flush();
      blocks.push({ type: "h2", text: line.slice(3).trim() });
      continue;
    }
    if (line.startsWith("|") && lines[index + 1] && isDivider(lines[index + 1])) {
      flush();
      table = { type: "table", headers: cells(line), rows: [] };
      index += 1;
      continue;
    }
    if (table && line.startsWith("|")) {
      table.rows.push(cells(line));
      continue;
    }
    if (line.startsWith("- ")) {
      flushTable();
      if (!list || list.type !== "ul") {
        flushList();
        list = { type: "ul", items: [] };
      }
      list.items.push(inline(line.slice(2).trim()));
      continue;
    }
    if (/^\d+\.\s/.test(line)) {
      flushTable();
      if (!list || list.type !== "ol") {
        flushList();
        list = { type: "ol", items: [] };
      }
      list.items.push(inline(line.replace(/^\d+\.\s/, "").trim()));
      continue;
    }
    flush();
    blocks.push({ type: "p", parts: inline(line.trim()) });
  }
  flush();
  if (!meta.title || !meta.description || !meta.date) {
    throw new Error(`Article ${slug} needs title, description, and date`);
  }
  return {
    slug,
    path: `${basePath}/${slug}`,
    title: meta.title,
    seoTitle: meta.seoTitle || `${meta.title} | InvitesReady`,
    description: meta.description,
    date: meta.date,
    author: meta.author || "InvitesReady",
    index: meta.index !== false,
    blocks,
  };
}
