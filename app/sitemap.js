import { listBlogPostSlugs } from "@/lib/blogContent";
import { blogPostCanonicalUrl } from "@/lib/blogMetaOverrides";
import { locales, localeBlogLocales } from "@/lib/i18n/config";
import { localePath } from "@/lib/i18n/routing";

export const dynamic = "force-static";

const BASE = "https://theinstaviewer.com";
const NOW = new Date().toISOString();

const STATIC_PAGES = [
  { path: "", priority: "1.00", changefreq: "daily" },
  { path: "viewer", priority: "0.90", changefreq: "daily" },
  { path: "instagram-downloader", priority: "0.90", changefreq: "daily" },
  { path: "about", priority: "0.70", changefreq: "monthly" },
  { path: "contact", priority: "0.50", changefreq: "yearly" },
  { path: "privacy-policy", priority: "0.60", changefreq: "monthly" },
  { path: "terms", priority: "0.50", changefreq: "yearly" },
];

function siteUrl(path) {
  return `${BASE}${path.startsWith("/") ? path : `/${path}`}`;
}

export default function sitemap() {
  const urls = [];

  urls.push({
    url: siteUrl("/"),
    lastModified: NOW,
    changeFrequency: "daily",
    priority: 1.0,
  });

  for (const locale of locales) {
    for (const page of STATIC_PAGES) {
      // English home is already listed as / — skip duplicate /en/.
      if (locale === "en" && !page.path) continue;

      const path = page.path ? localePath(locale, page.path) : localePath(locale);
      urls.push({
        url: siteUrl(path),
        lastModified: NOW,
        changeFrequency: page.changefreq,
        priority: parseFloat(page.priority),
      });
    }
  }

  for (const locale of localeBlogLocales) {
    urls.push({
      url: siteUrl(localePath(locale, "blogs")),
      lastModified: NOW,
      changeFrequency: "daily",
      priority: 0.85,
    });
  }

  urls.push({
    url: siteUrl("/blog/"),
    lastModified: NOW,
    changeFrequency: "daily",
    priority: 0.9,
  });

  for (const slug of listBlogPostSlugs()) {
    const relativePath = slug.join("/");
    urls.push({
      url: blogPostCanonicalUrl(relativePath),
      lastModified: NOW,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  return urls;
}
