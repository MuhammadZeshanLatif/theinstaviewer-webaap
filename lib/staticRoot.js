import path from "node:path";

// Root folder of the static HTML content (index.html, locale pages, /blog, etc.)
// that the marketing pages are built from. It now lives INSIDE the project at
// ./legacy-site so the frontend is fully self-contained. Can still be overridden
// with the STATIC_HTML_ROOT env var if needed.
export const STATIC_HTML_ROOT =
  process.env.STATIC_HTML_ROOT || path.join(process.cwd(), "legacy-site");
