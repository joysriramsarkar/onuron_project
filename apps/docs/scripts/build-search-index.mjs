// Builds public/search-index.json for the Bengali-aware docs search page.
// Run before `astro dev` / `astro build` (see package.json scripts).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { normalizeBn } from "../src/scripts/bengali-search.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const docsDir = path.resolve(here, "../src/content/docs");
const outFile = path.resolve(here, "../public/search-index.json");

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else if (/\.mdx?$/.test(entry.name)) out.push(p);
  }
  return out;
}

function frontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { body: source, title: "", description: "" };
  const meta = match[1];
  const field = (name) => {
    const m = meta.match(new RegExp(`^${name}:\\s*(.+)$`, "m"));
    return m ? m[1].trim().replace(/^["']|["']$/g, "") : "";
  };
  return { body: source.slice(match[0].length), title: field("title"), description: field("description") };
}

function cleanMarkdown(lines) {
  const out = [];
  let inFence = false;
  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    let text = line
      .replace(/<!--.*?-->/g, "")
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/`([^`]*)`/g, "$1")
      .replace(/<[^>]+>/g, " ")
      .replace(/^\s{0,3}>\s?/, "")
      .replace(/^\s{0,3}([-*+]|\d+\.)\s+/, "")
      .replace(/[*_~]{1,3}/g, "")
      .replace(/\|/g, " ");
    out.push(text);
  }
  return out.join("\n");
}

function urlFor(relPath) {
  let slug = relPath.replace(/\\/g, "/").replace(/\.mdx?$/, "");
  if (slug === "index") return "/";
  if (slug.endsWith("/index")) slug = slug.slice(0, -"/index".length);
  return `/${slug}/`;
}

function entriesForFile(file) {
  const rel = path.relative(docsDir, file);
  if (/^404\.mdx?$/.test(rel)) return [];
  const source = fs.readFileSync(file, "utf8");
  const { body, title: fmTitle, description } = frontmatter(source);
  const url = urlFor(rel);
  const fallbackTitle = path.basename(rel).replace(/\.mdx?$/, "");
  const page = fmTitle || fallbackTitle;

  const sections = [];
  let heading = page;
  let buffer = [];

  const flush = () => {
    const text = cleanMarkdown(buffer).replace(/[ \t]+/g, " ").replace(/\n{2,}/g, "\n").trim();
    if (normalizeBn(text).length >= 25) {
      sections.push({ url, page, heading, text });
    }
    buffer = [];
  };

  for (const line of body.split(/\r?\n/)) {
    const h = line.match(/^#{1,3}\s+(.+?)\s*#*\s*$/);
    if (h) {
      flush();
      heading = h[1].trim();
      continue;
    }
    buffer.push(line);
  }
  flush();

  if (sections.length > 0 && description) {
    sections[0].text = `${description}\n${sections[0].text}`;
  }
  return sections;
}

const index = walk(docsDir).flatMap(entriesForFile);
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(index));
console.log(`search index: ${index.length} sections from ${walk(docsDir).length} pages → ${path.relative(process.cwd(), outFile)}`);
