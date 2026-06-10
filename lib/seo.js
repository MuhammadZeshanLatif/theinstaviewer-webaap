import { resolveLocale, locales } from "@/lib/i18n/config";
import { localePath } from "@/lib/i18n/routing";

export const SITE_ORIGIN = "https://theinstaviewer.com";

/** Public canonical homepage URL per locale (always trailing slash). */
export function homeCanonicalUrl(locale) {
  const resolved = resolveLocale(locale);
  return `${SITE_ORIGIN}${localePath(resolved)}`;
}

/** hreflang → absolute homepage URL (trailing slash, matches Google index). */
export function homeHreflangLanguages() {
  const languages = Object.fromEntries(
    locales.map((code) => [code, `${SITE_ORIGIN}${localePath(code)}`]),
  );
  languages["x-default"] = `${SITE_ORIGIN}/`;
  return languages;
}

export function pageCanonicalUrl(locale, subpath = "") {
  const resolved = resolveLocale(locale);
  return `${SITE_ORIGIN}${localePath(resolved, subpath)}`;
}
