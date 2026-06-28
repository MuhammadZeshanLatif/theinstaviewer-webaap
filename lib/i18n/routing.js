import {
  isValidLocale,
  defaultLocale,
  locales,
  localeUrlSlugs,
  resolveLocale,
} from "./config";
/** Locale-prefixed path with trailing slash (matches indexed URLs: /de/, /de/about/). */
export function localePath(locale, subpath = "") {
  const resolved = resolveLocale(locale);
  const safe = isValidLocale(resolved) ? resolved : defaultLocale;
  const slug = localeUrlSlugs[safe] || safe;
  const tail = String(subpath || "").replace(/^\/+|\/+$/g, "");
  return tail ? `/${slug}/${tail}/` : `/${slug}/`;
}

export function stripLocaleFromPathname(pathname, locale) {
  const prefix = `/${locale}`;
  if (pathname === prefix || pathname === `${prefix}/`) {
    return "/";
  }
  if (pathname.startsWith(`${prefix}/`)) {
    return pathname.slice(prefix.length) || "/";
  }
  return pathname;
}

export function getLocaleSwitchHref(targetLocale, pathname) {
  const safeLocale = isValidLocale(targetLocale) ? targetLocale : defaultLocale;
  const segments = pathname.split("/").filter(Boolean);
  const currentLocale = segments.length > 0 ? resolveLocale(segments[0]) : null;

  if (currentLocale && isValidLocale(currentLocale)) {
    segments[0] = localeUrlSlugs[safeLocale] || safeLocale;
    return `/${segments.join("/")}/`;
  }

  return localePath(safeLocale);
}

export function pathHasLocalePrefix(pathname) {
  return locales.some(
    (l) => pathname === `/${l}` || pathname === `/${l}/` || pathname.startsWith(`/${l}/`),
  );
}
