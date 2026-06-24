import fs from "node:fs";
import path from "node:path";

const SOURCE = path.join(
  process.cwd(),
  "imports",
  "check-insta-page-source",
  "theinstaviewer_static_homepage",
  "index.html",
);

/**
 * Map the standalone design's plain class names onto the scoped CSS-module
 * class names. Unknown names (none expected) pass through unchanged.
 */
function mapClasses(html, styleModule) {
  return html.replace(/class="([^"]+)"/g, (_, value) => {
    const mapped = value
      .split(/\s+/)
      .filter(Boolean)
      .map((name) => styleModule[name] || name)
      .join(" ");
    return `class="${mapped}"`;
  });
}

/**
 * Build the new TheInstaViewer design body (hero → FAQ) from the standalone
 * static source. Drops the supplementary sections that are not part of the
 * approved reference layout, rewrites asset paths, wires the hero search box to
 * the React viewer (#usernameInput / #searchBtn) and injects the #resultsSection
 * anchor the viewer mounts after.
 *
 * Shared by the home page (/[locale]) and the /check-insta-page preview so both
 * render an identical body; pass each caller's own CSS-module object.
 */
export function getNewDesignHtml(styleModule) {
  const source = fs.readFileSync(SOURCE, "utf8");
  let html = source.match(/<main>([\s\S]*?)<\/main>/i)?.[1] || "";

  html = html
    .replace(
      /<section class="table-section container">\s*<h2>Public vs Private Instagram Content[\s\S]*?<\/section>/i,
      "",
    )
    .replace(
      /<section class="section container">\s*<h2>Instagram Story Viewer for iPhone[\s\S]*?<\/section>/i,
      "",
    )
    .replace(/<section class="why-section">[\s\S]*?<\/section>/i, "")
    .replace(/<section class="two-col container" id="safety">[\s\S]*?<\/section>/i, "")
    .replace(/<section class="closing">[\s\S]*?<\/section>/i, "");

  html = html
    .replaceAll('src="assets/', 'src="/assets/check-insta-page/')
    .replace(
      /\/assets\/check-insta-page\/images\/(hero-phone|media-download-bundle|section-download-media|section-search-bar|section-stories-reels-posts)\.webp"/g,
      "/assets/check-insta-page/images/$1.webp?v=20260624-alpha\"",
    )
    .replace(
      '<img class="hero-bg" src="/assets/check-insta-page/images/hero-gradient-bg.webp" alt="" />',
      '<img class="hero-bg" src="/assets/check-insta-page/images/hero-gradient-bg.webp?v=20260624-speed" alt="" fetchpriority="high" decoding="async" />',
    )
    .replace(
      '<img class="phone" src="/assets/check-insta-page/images/hero-phone.webp?v=20260624-alpha" alt="Instagram profile mockup on a smartphone" />',
      '<img class="phone" src="/assets/check-insta-page/images/hero-phone.webp?v=20260624-alpha" alt="Instagram profile mockup on a smartphone" fetchpriority="high" decoding="async" />',
    )
    .replace(
      /<img(?![^>]*(?:loading=|fetchpriority=|class="float-icon))/g,
      '<img loading="lazy" decoding="async"',
    )
    .replace(
      /<img class="float-icon/g,
      '<img decoding="async" class="float-icon',
    )
    .replace(
      '<form class="hero-search" id="viewer">',
      '<div class="hero-search" id="viewer">',
    )
    .replace(
      '<input type="text" placeholder="Enter Instagram username" aria-label="Enter Instagram username" />',
      '<input id="usernameInput" type="text" placeholder="Enter Instagram username" aria-label="Enter Instagram username" autocomplete="off" />',
    )
    .replace(
      '<button type="submit">View Stories</button>',
      '<button id="searchBtn" type="button">View Stories</button>',
    )
    .replace("</form>", "</div>");

  const heroEnd = html.indexOf("</section>");
  if (heroEnd !== -1) {
    const insertAt = heroEnd + "</section>".length;
    html =
      html.slice(0, insertAt) +
      '<section id="resultsSection" hidden aria-live="polite"></section>' +
      html.slice(insertAt);
  }

  return mapClasses(html, styleModule);
}
