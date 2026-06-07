import { listBlogPostSlugs } from "@/lib/blogContent";

// Computed entirely at build time (no per-request data) — required for static export.
export const dynamic = "force-static";

const BASE = "https://theinstaviewer.com";
const NOW  = new Date().toISOString();

const LOCALES = ["en","es","fr","de","it","ar","tr","vi","pt","ko"];

const STATIC_PAGES = [
  { path: "",                  priority: "1.00", changefreq: "daily"   },
  { path: "/viewer",           priority: "0.90", changefreq: "daily"   },
  { path: "/instagram-downloader", priority: "0.90", changefreq: "daily" },
  { path: "/about",            priority: "0.70", changefreq: "monthly" },
  { path: "/contact",          priority: "0.50", changefreq: "yearly"  },
  { path: "/privacy-policy",   priority: "0.60", changefreq: "monthly" },
  { path: "/terms",            priority: "0.50", changefreq: "yearly"  },
];

export default function sitemap() {
  const urls = [];

  // ── Locale pages ──────────────────────────────────────────────────────────
  for (const locale of LOCALES) {
    for (const page of STATIC_PAGES) {
      urls.push({
        url:             `${BASE}/${locale}${page.path}`,
        lastModified:    NOW,
        changeFrequency: page.changefreq,
        priority:        parseFloat(page.priority),
      });
    }
  }

  // ── Blog index ────────────────────────────────────────────────────────────
  urls.push({
    url:             `${BASE}/blog`,
    lastModified:    NOW,
    changeFrequency: "daily",
    priority:        0.90,
  });

  // ── Blog posts ────────────────────────────────────────────────────────────
  const slugs = listBlogPostSlugs();
  for (const slug of slugs) {
    const path = slug.join("/");
    urls.push({
      url:             `${BASE}/blog/${path}`,
      lastModified:    NOW,
      changeFrequency: "weekly",
      priority:        0.80,
    });
  }

  return urls;
}
