export const locales = ["en", "es", "fr", "de", "it", "ar", "tr", "vi", "pt-BR", "ko"];

export const defaultLocale = "en";

/** Locales with a localized /{locale}/blogs/ index (all non-English locales). */
export const localeBlogLocales = ["es", "fr", "de", "it", "ar", "tr", "vi", "pt-BR", "ko"];

export const rtlLocales = ["ar"];

export const languageLabels = {
  en: "English",
  es: "Spanish",
  fr: "French",
  de: "German",
  it: "Italian",
  ar: "Arabic",
  tr: "Turkish",
  vi: "Vietnamese",
  "pt-BR": "Portuguese",
  ko: "한국어",
};

export const localeHtmlSources = {
  en: "index.html",
  es: "es/index.html",
  fr: "fr/index.html",
  de: "de/index.html",
  it: "it/index.html",
  ar: "ar/index.html",
  tr: "tr/index.html",
  vi: "vi/index.html",
  "pt-BR": "pt-BR/index.html",
  ko: "ko/index.html",
};

export function isRtlLocale(locale) {
  return rtlLocales.includes(locale);
}

export function isValidLocale(value) {
  return locales.includes(value);
}

export function resolveLocale(value) {
  if (value === "pt") return "pt-BR";
  return isValidLocale(value) ? value : defaultLocale;
}
