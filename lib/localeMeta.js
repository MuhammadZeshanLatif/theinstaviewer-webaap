import fs from "node:fs";
import path from "node:path";
import { localeHtmlSources, resolveLocale } from "@/lib/i18n/config";
import { extractPageMeta } from "@/lib/blogMetadata";
import { STATIC_HTML_ROOT } from "@/lib/staticRoot";

export function getLegacyHomeMeta(locale) {
  const resolved = resolveLocale(locale);
  const relativePath = localeHtmlSources[resolved];
  if (!relativePath) {
    return null;
  }

  const rawHtml = fs.readFileSync(path.join(STATIC_HTML_ROOT, relativePath), "utf-8");
  const meta = extractPageMeta(rawHtml);

  if (!meta.title && !meta.description) {
    return null;
  }

  return {
    title: meta.title,
    description: meta.description,
  };
}
