import { resolveLocale, locales, defaultLocale } from "@/lib/i18n/config";
import { localePath } from "@/lib/i18n/routing";

export const SITE_ORIGIN = "https://theinstaviewer.com";

/** Public canonical homepage URL per locale (always trailing slash). */
export function homeCanonicalUrl(locale) {
  const resolved = resolveLocale(locale);
  if (resolved === defaultLocale) {
    return `${SITE_ORIGIN}/`;
  }
  return `${SITE_ORIGIN}${localePath(resolved)}`;
}

/** hreflang → absolute homepage URL (trailing slash, matches Google index). */
export function homeHreflangLanguages() {
  const languages = Object.fromEntries(
    locales.map((code) => [
      code,
      code === defaultLocale
        ? `${SITE_ORIGIN}/`
        : `${SITE_ORIGIN}${localePath(code)}`,
    ]),
  );
  languages["x-default"] = `${SITE_ORIGIN}/`;
  return languages;
}

export function pageCanonicalUrl(locale, subpath = "") {
  const resolved = resolveLocale(locale);
  return `${SITE_ORIGIN}${localePath(resolved, subpath)}`;
}

/** hreflang → absolute URL for a given subpath across all locales + x-default. */
export function pageHreflangLanguages(subpath) {
  const languages = Object.fromEntries(
    locales.map((code) => [code, `${SITE_ORIGIN}${localePath(code, subpath)}`]),
  );
  languages["x-default"] = `${SITE_ORIGIN}${localePath(defaultLocale, subpath)}`;
  return languages;
}

/** Shared metadata block for locale inner pages (canonical + hreflang). */
export function localePageMetadata(locale, subpath, { title, description }) {
  return {
    title,
    description,
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: pageCanonicalUrl(locale, subpath),
      languages: pageHreflangLanguages(subpath),
    },
  };
}
