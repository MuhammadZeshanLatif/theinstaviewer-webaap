import path from "node:path";

// Root folder of the legacy static HTML site (index.html, locale pages, /blog, etc.)
// that the marketing pages are built from. By default it sits one level above the
// Next.js project (process.cwd()/..), but it can be overridden with the
// STATIC_HTML_ROOT env var so the frontend can be deployed independently.
export const STATIC_HTML_ROOT =
  process.env.STATIC_HTML_ROOT || path.join(process.cwd(), "..");
