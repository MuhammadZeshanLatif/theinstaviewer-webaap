import { resolveLocale } from "@/lib/i18n/config";

export const SITE_ORIGIN = "https://theinstaviewer.com";

/** Public URL path per locale (matches actual served URLs). */
export const localeCanonicalPath = {
  en: "/en",
  es: "/es",
  fr: "/fr",
  de: "/de",
  it: "/it",
  ar: "/ar",
  tr: "/tr",
  vi: "/vi",
  pt: "/pt-BR",
  ko: "/ko",
};

export function homeCanonicalUrl(locale) {
  const resolved = resolveLocale(locale);
  return `${SITE_ORIGIN}${localeCanonicalPath[resolved]}`;
}

/** hreflang → absolute URL for homepage alternates. */
export function homeHreflangLanguages() {
  const languages = {
    en:       `${SITE_ORIGIN}/en`,
    es:       `${SITE_ORIGIN}/es`,
    fr:       `${SITE_ORIGIN}/fr`,
    de:       `${SITE_ORIGIN}/de`,
    it:       `${SITE_ORIGIN}/it`,
    ar:       `${SITE_ORIGIN}/ar`,
    tr:       `${SITE_ORIGIN}/tr`,
    vi:       `${SITE_ORIGIN}/vi`,
    "pt-BR":  `${SITE_ORIGIN}/pt-BR`,
    ko:       `${SITE_ORIGIN}/ko`,
    "x-default": `${SITE_ORIGIN}/en`,
  };
  return languages;
}
