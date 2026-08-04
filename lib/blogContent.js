import fs from "node:fs";
import path from "node:path";
import { normalizeBlogHtml } from "./htmlTransforms";
import {
  extractPageMeta,
  applyBlogIndexMetaOverrides,
  applyBlogPostMetaOverrides,
} from "./blogMetadata";
import { STATIC_HTML_ROOT } from "./staticRoot";

const BLOG_ROOT = path.join(STATIC_HTML_ROOT, "blog");
const EXCLUDED_BLOG_FILES = new Set([
  "advice/how-to-skyrocket-your-instagram-story-views.html",
]);

function readBlogFile(relativePath) {
  return fs.readFileSync(path.join(BLOG_ROOT, relativePath), "utf-8");
}

function extractBetween(rawHtml, startMarker, endMarker) {
  const start = rawHtml.indexOf(startMarker);
  const end = rawHtml.indexOf(endMarker);

  if (start === -1 || end === -1 || end <= start) {
    return null;
  }

  return rawHtml.slice(start, end).trim();
}

function extractInlineStyle(rawHtml) {
  const styleMatch = rawHtml.match(/<style>([\s\S]*?)<\/style>/i);
  return styleMatch ? styleMatch[1].trim() : "";
}

function formatPublishedDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

function synchronizeBlogIndexDates(html) {
  return html.replace(/<article\b[\s\S]*?<\/article>/gi, (article) => {
    const hrefMatch = article.match(/href="(?:\/blog\/|\.\/)([^"]+\.html)"/i);
    if (!hrefMatch) return article;

    const relativeArticlePath = hrefMatch[1].replace(/^advise\//i, "advice/");
    const articlePath = path.join(BLOG_ROOT, relativeArticlePath);
    if (!fs.existsSync(articlePath)) return article;

    const articleHtml = fs.readFileSync(articlePath, "utf-8");
    const publishedMatch = articleHtml.match(
      /"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})(?:T[^"]*)?"/i,
    );
    if (!publishedMatch) return article;

    return article.replace(
      /(<span[^>]*>\s*<i[^>]*fa-calendar[^>]*><\/i>\s*)[^<]*(<\/span>)/i,
      `$1${formatPublishedDate(publishedMatch[1])}$2`,
    );
  });
}

function extractPostBody(rawHtml) {
  const markers = [
    ["<!-- Article Header -->", "<!-- Footer -->"],
    ["<!-- Page Header -->", "<!-- Footer -->"],
  ];

  for (const [start, end] of markers) {
    const chunk = extractBetween(rawHtml, start, end);
    if (chunk) {
      return chunk;
    }
  }

  const headerEnd = rawHtml.indexOf("</header>");
  const footerComment = rawHtml.indexOf("<!-- Footer -->");
  const footerTagStart = headerEnd !== -1 ? rawHtml.indexOf("<footer", headerEnd) : -1;
  const footerStart =
    footerComment !== -1 && (footerTagStart === -1 || footerComment < footerTagStart)
      ? footerComment
      : footerTagStart;

  if (headerEnd !== -1 && footerStart !== -1 && footerStart > headerEnd) {
    return rawHtml.slice(headerEnd + "</header>".length, footerStart).trim();
  }

  throw new Error("Could not extract blog post body");
}

export function listBlogPostSlugs() {
  const slugs = [];

  function walk(relativeDir) {
    const dirPath = path.join(BLOG_ROOT, relativeDir);
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const entryRelative = relativeDir ? `${relativeDir}/${entry.name}` : entry.name;

      if (entry.isDirectory()) {
        walk(entryRelative);
        continue;
      }

      if (entry.isFile() && entry.name.endsWith(".html") && entry.name !== "index.html") {
        const normalizedEntry = entryRelative.replace(/\\/g, "/");
        if (EXCLUDED_BLOG_FILES.has(normalizedEntry)) continue;
        slugs.push(normalizedEntry.split("/"));
      }
    }
  }

  walk("");
  return slugs;
}

export function getBlogIndexContent() {
  const rawHtml = readBlogFile("index.html");
  const inlineStyle = extractInlineStyle(rawHtml);
  const footerStart = rawHtml.indexOf("<!-- Footer -->");
  const pageHeaderStart = rawHtml.indexOf("<!-- Page Header -->");
  const headerEnd = rawHtml.indexOf("</header>");

  if (footerStart === -1 || headerEnd === -1) {
    throw new Error("Could not extract blog index content");
  }

  // Skip legacy header + third-party ad injectors; content starts at the hero section.
  const bodyStart =
    pageHeaderStart !== -1 ? pageHeaderStart : headerEnd + "</header>".length;
  const bodyHtml = synchronizeBlogIndexDates(rawHtml.slice(bodyStart, footerStart).trim());
  const metaSource = applyBlogIndexMetaOverrides(rawHtml);

  return {
    inlineStyle,
    html: normalizeBlogHtml(bodyHtml),
    meta: extractPageMeta(metaSource),
  };
}

export function getBlogPostContent(slugParts) {
  const relativePath = slugParts.join("/");
  let filePath = relativePath;

  if (!filePath.endsWith(".html")) {
    filePath += ".html";
  }

  const rawHtml = readBlogFile(filePath);
  const normalizedHtml = applyBlogPostMetaOverrides(filePath, rawHtml);
  const inlineStyle = extractInlineStyle(normalizedHtml);
  const bodyHtml = extractPostBody(normalizedHtml);

  return {
    inlineStyle,
    html: normalizeBlogHtml(bodyHtml),
    meta: extractPageMeta(normalizedHtml),
  };
}

export function getRawBlogHtml(slugParts) {
  const relativePath = slugParts.join("/");
  const filePath = relativePath.endsWith(".html") ? relativePath : `${relativePath}.html`;
  return readBlogFile(filePath);
}

export function slugToPathname(slugParts) {
  const path = slugParts.join("/");
  const withExt = path.endsWith(".html") ? path : `${path}.html`;
  return `/blog/${withExt}`;
}
