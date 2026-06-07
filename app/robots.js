// Computed entirely at build time (no per-request data) — required for static export.
export const dynamic = "force-static";

const BASE = "https://theinstaviewer.com";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/en/",
          "/es/",
          "/fr/",
          "/de/",
          "/it/",
          "/ar/",
          "/tr/",
          "/vi/",
          "/pt/",
          "/ko/",
          "/blog/",
          "/sitemap.xml",
        ],
        disallow: [
          "/api/",
          "/_next/",
          "/assets/",
        ],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
    host:    BASE,
  };
}
