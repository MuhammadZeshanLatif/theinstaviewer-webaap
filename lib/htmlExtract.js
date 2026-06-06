import fs from "node:fs";
import path from "node:path";
import { localeHtmlSources } from "./i18n/config";
import { normalizeHtml } from "./htmlTransforms";
import { STATIC_HTML_ROOT as STATIC_ROOT } from "./staticRoot";

export function readStaticHtml(relativePath) {
  return fs.readFileSync(path.join(STATIC_ROOT, relativePath), "utf-8");
}

export function extractBetween(rawHtml, startMarker, endMarker) {
  const start = rawHtml.indexOf(startMarker);
  const end = rawHtml.indexOf(endMarker);

  if (start === -1 || end === -1 || end <= start) {
    throw new Error(`Could not extract HTML between markers: ${startMarker} ... ${endMarker}`);
  }

  return rawHtml.slice(start, end).trim();
}

export function extractInlineStyle(rawHtml) {
  const styleMatch = rawHtml.match(/<style>([\s\S]*?)<\/style>/i);
  return styleMatch ? styleMatch[1].trim() : "";
}

export function getHomepageContent(locale) {
  const rawHtml = readStaticHtml(localeHtmlSources[locale]);
  const bodyHtml = extractBetween(rawHtml, "<!-- Header -->", "<!-- Bootstrap JS -->");
  const schemaMatch = rawHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);

  return {
    html: normalizeHtml(bodyHtml, locale),
    schema: schemaMatch ? schemaMatch[1].trim() : null,
  };
}

export function getInnerPageHtml(locale, page) {
  const contentPath = path.join(process.cwd(), "content", "pages", locale, `${page}.html`);

  if (fs.existsSync(contentPath)) {
    return normalizeHtml(fs.readFileSync(contentPath, "utf-8"), locale);
  }

  const legacyFiles = {
    about: "about.html",
    contact: "contact.html",
    "privacy-policy": "privacy.html",
    terms: "terms.html",
  };

  const rawHtml = readStaticHtml(legacyFiles[page]);
  const contentHtml = extractBetween(rawHtml, "<!-- Page Header -->", "<!-- Footer -->");
  return normalizeHtml(contentHtml, locale);
}

export function getContactModalHtml(locale) {
  const contentPath = path.join(process.cwd(), "content", "pages", locale, "contact-modal.html");
  if (fs.existsSync(contentPath)) {
    return normalizeHtml(fs.readFileSync(contentPath, "utf-8"), locale);
  }

  const rawHtml = readStaticHtml("contact.html");
  const modalHtml = extractBetween(rawHtml, "<!-- Success Modal -->", "<!-- Bootstrap JS -->");
  return normalizeHtml(modalHtml, locale);
}

export function getInnerPageInlineStyle(page) {
  const legacyFiles = {
    about: "about.html",
    contact: "contact.html",
    "privacy-policy": "privacy.html",
    terms: "terms.html",
  };

  const rawHtml = readStaticHtml(legacyFiles[page]);
  return extractInlineStyle(rawHtml);
}
