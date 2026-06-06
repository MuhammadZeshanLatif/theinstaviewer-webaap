import fs from "node:fs";
import path from "node:path";
import { normalizeHomeHtml } from "./htmlTransforms";
import { STATIC_HTML_ROOT } from "./staticRoot";

function readLegacyPage(fileName) {
  const filePath = path.join(STATIC_HTML_ROOT, fileName);
  return fs.readFileSync(filePath, "utf-8");
}

function extractBetween(rawHtml, startMarker, endMarker) {
  const start = rawHtml.indexOf(startMarker);
  const end = rawHtml.indexOf(endMarker);

  if (start === -1 || end === -1 || end <= start) {
    throw new Error(`Could not extract HTML between markers: ${startMarker} ... ${endMarker}`);
  }

  return rawHtml.slice(start, end).trim();
}

function extractInlineStyle(rawHtml) {
  const styleMatch = rawHtml.match(/<style>([\s\S]*?)<\/style>/i);
  return styleMatch ? styleMatch[1].trim() : "";
}

export function getAboutPageContent() {
  const rawHtml = readLegacyPage("about.html");
  const inlineStyle = extractInlineStyle(rawHtml);
  const contentHtml = extractBetween(rawHtml, "<!-- Page Header -->", "<!-- Footer -->");

  return {
    inlineStyle,
    html: normalizeHomeHtml(contentHtml),
  };
}

export function getContactPageContent() {
  const rawHtml = readLegacyPage("contact.html");
  const contentHtml = extractBetween(rawHtml, "<!-- Page Header -->", "<!-- Footer -->");
  const modalHtml = extractBetween(rawHtml, "<!-- Success Modal -->", "<!-- Bootstrap JS -->");

  return {
    html: normalizeHomeHtml(contentHtml),
    modalHtml: normalizeHomeHtml(modalHtml),
  };
}
