// Computed entirely at build time (no per-request data) — required for static export.
export const dynamic = "force-static";

const BASE = "https://theinstaviewer.com";

const LOCALE_PREFIXES = [
  "/en/",
  "/es/",
  "/fr/",
  "/de/",
  "/it/",
  "/ar/",
  "/tr/",
  "/vi/",
  "/pt-BR/",
  "/ko/",
];

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", ...LOCALE_PREFIXES, "/blog/", "/sitemap.xml"],
        disallow: [
          "/api/",
          "/_next/",
          "/assets/",
          "/admin/",
          "/*/check-insta-page/",
        ],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
    host: BASE,
  };
}
