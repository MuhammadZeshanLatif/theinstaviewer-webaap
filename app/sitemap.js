import fs from "node:fs";
import path from "node:path";
import { listBlogPostSlugs } from "@/lib/blogContent";
import { blogPostCanonicalUrl, isNoindexBlogPost } from "@/lib/blogMetaOverrides";
import { locales } from "@/lib/i18n/config";
import { localePath } from "@/lib/i18n/routing";
import { STATIC_HTML_ROOT } from "@/lib/staticRoot";

export const dynamic = "force-static";

const BASE = "https://theinstaviewer.com";
const NOW = new Date().toISOString();

function fileMtime(relativePath) {
  try {
    const full = path.join(STATIC_HTML_ROOT, relativePath);
    return fs.statSync(full).mtime.toISOString();
  } catch {
    return NOW;
  }
}

function blogFileMtime(slugParts) {
  try {
    const rel = slugParts.join("/");
    const full = path.join(STATIC_HTML_ROOT, "blog", rel.endsWith(".html") ? rel : `${rel}.html`);
    return fs.statSync(full).mtime.toISOString();
  } catch {
    return NOW;
  }
}

const STATIC_PAGES = [
  { path: "", priority: "1.00", changefreq: "daily" },
  { path: "instagram-downloader", priority: "0.90", changefreq: "daily" },
  { path: "blog", priority: "0.90", changefreq: "daily" },
  { path: "about", priority: "0.70", changefreq: "monthly" },
  { path: "contact", priority: "0.50", changefreq: "yearly" },
  { path: "privacy-policy", priority: "0.60", changefreq: "monthly" },
  { path: "terms", priority: "0.50", changefreq: "yearly" },
  // check-insta-page is a private preview — intentionally omitted (noindex + robots disallow).
];

const TURKISH_EDITORIAL_PAGES = [
  {
    path: "/tr/anonyig-alternatifi/",
    lastModified: "2026-08-04T00:00:00.000Z",
    changeFrequency: "monthly",
    priority: 0.8,
  },
];

function siteUrl(path) {
  return `${BASE}${path.startsWith("/") ? path : `/${path}`}`;
}

export default function sitemap() {
  const urls = [];

  urls.push({
    url: siteUrl("/"),
    lastModified: fileMtime("index.html"),
    changeFrequency: "daily",
    priority: 1.0,
  });

  const LEGACY_FILES = {
    "": (locale) => locale === "en" ? "index.html" : `${locale}/index.html`,
    about: () => "about.html",
    contact: () => "contact.html",
    "instagram-downloader": (locale) => locale === "en" ? "index.html" : `${locale}/index.html`,
    blog: () => "blog/index.html",
    "privacy-policy": () => "privacy.html",
    terms: () => "terms.html",
  };

  for (const locale of locales) {
    for (const page of STATIC_PAGES) {
      if (locale === "en" && !page.path) continue;

      const urlPath = page.path ? localePath(locale, page.path) : localePath(locale);
      const legacyFile = LEGACY_FILES[page.path]?.(locale);
      urls.push({
        url: siteUrl(urlPath),
        lastModified: legacyFile ? fileMtime(legacyFile) : NOW,
        changeFrequency: page.changefreq,
        priority: parseFloat(page.priority),
      });
    }
  }

  for (const page of TURKISH_EDITORIAL_PAGES) {
    urls.push({
      url: siteUrl(page.path),
      lastModified: page.lastModified,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    });
  }



  for (const slug of listBlogPostSlugs()) {
    const relativePath = slug.join("/");
    // Off-topic posts are noindex — keep them out of the sitemap.
    if (isNoindexBlogPost(relativePath)) continue;
    urls.push({
      url: blogPostCanonicalUrl(relativePath),
      lastModified: blogFileMtime(slug),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  return urls;
}
