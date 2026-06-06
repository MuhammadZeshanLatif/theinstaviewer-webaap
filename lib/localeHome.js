import fs from "node:fs";
import path from "node:path";
import { localeHtmlSources } from "./i18n/config";
import { normalizeHtml } from "./htmlTransforms";
import { STATIC_HTML_ROOT as STATIC_ROOT } from "./staticRoot";

function readStaticHtml(relativePath) {
  return fs.readFileSync(path.join(STATIC_ROOT, relativePath), "utf-8");
}

function extractBetween(rawHtml, startMarker, endMarker) {
  const start = rawHtml.indexOf(startMarker);
  const end = rawHtml.indexOf(endMarker);

  if (start === -1 || end === -1 || end <= start) {
    throw new Error(`Could not extract HTML between markers: ${startMarker} ... ${endMarker}`);
  }

  return rawHtml.slice(start, end).trim();
}

/**
 * Split home page HTML into two parts so we can insert the React viewer between them:
 *  aboveHtml  — hero section + search bar (everything up to "<!-- Results Section -->")
 *  belowHtml  — how-to, FAQ, latest articles etc. (everything after results, to footer)
 *
 * Falls back to the whole page in aboveHtml if markers are missing (for locales whose
 * HTML structure differs).
 */
function splitHomeHtml(rawHtml) {
  const leaderboardMarker  = "<!-- Leaderboard:";
  const heroMarker         = '<section class="hero-section';
  const resultsMarker      = "<!-- Results Section -->";
  const howToMarker        = "<!-- How to Use Section -->";
  const footerMarker       = "<!-- Footer -->";

  // Start the home content at the hero section so we DROP the in-page
  // leaderboard ad-banner that sits between the header and the hero. The global
  // top ad is already rendered once by LocaleShell, so including it here too
  // produced two stacked ad slots at the top of the page.
  const heroStart = rawHtml.indexOf(heroMarker);
  const mainStart =
    heroStart !== -1 ? heroStart :
    rawHtml.includes(leaderboardMarker) ? rawHtml.indexOf(leaderboardMarker) :
    rawHtml.indexOf("</header>") + "</header>".length;

  const resultsStart = rawHtml.indexOf(resultsMarker);
  const footerStart  = rawHtml.indexOf(footerMarker);

  // Find the SECOND occurrence of "How to Use Section" — that is the real section
  // that comes after the results placeholder, not the tiny comment before it.
  const firstHowTo  = rawHtml.indexOf(howToMarker);
  const secondHowTo = firstHowTo !== -1
    ? rawHtml.indexOf(howToMarker, firstHowTo + howToMarker.length)
    : -1;

  // belowStart: prefer second "How to Use Section", fall back to first, then after results
  const belowStart =
    secondHowTo !== -1 ? secondHowTo :
    firstHowTo  !== -1 ? firstHowTo  :
    resultsStart !== -1 ? resultsStart : -1;

  if (
    mainStart === -1 ||
    resultsStart === -1 ||
    belowStart === -1 ||
    footerStart === -1
  ) {
    // Fallback — render everything as above, nothing below
    const fullHtml = rawHtml.slice(
      mainStart !== -1 ? mainStart : 0,
      footerStart !== -1 ? footerStart : rawHtml.length,
    ).trim();
    return { aboveHtml: fullHtml, belowHtml: "" };
  }

  const aboveHtml = rawHtml.slice(mainStart, resultsStart).trim();
  const belowHtml = rawHtml.slice(belowStart, footerStart).trim();

  return { aboveHtml, belowHtml };
}

export function getHomepageContent(locale) {
  const rawHtml = readStaticHtml(localeHtmlSources[locale]);
  const { aboveHtml, belowHtml } = splitHomeHtml(rawHtml);
  const overlaysHtml = extractBetween(rawHtml, "<!-- Media Viewer Modal -->", "<!-- Bootstrap JS -->");
  const schemaMatch  = rawHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);

  return {
    aboveHtml:   normalizeHtml(aboveHtml,   locale),
    belowHtml:   normalizeHtml(belowHtml,   locale),
    overlaysHtml: normalizeHtml(overlaysHtml, locale),
    schema: schemaMatch ? schemaMatch[1].trim() : null,
  };
}
