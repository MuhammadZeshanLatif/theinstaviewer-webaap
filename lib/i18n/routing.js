import { isValidLocale, defaultLocale, locales } from "./config";

/** Locale-prefixed path with trailing slash (matches indexed URLs: /de/, /de/about/). */
export function localePath(locale, subpath = "") {
  const safe = isValidLocale(locale) ? locale : defaultLocale;
  const tail = String(subpath || "").replace(/^\/+|\/+$/g, "");
  return tail ? `/${safe}/${tail}/` : `/${safe}/`;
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

  if (segments.length > 0 && isValidLocale(segments[0])) {
    segments[0] = safeLocale;
    return `/${segments.join("/")}/`;
  }

  return localePath(safeLocale);
}

export function pathHasLocalePrefix(pathname) {
  return locales.some(
    (l) => pathname === `/${l}` || pathname === `/${l}/` || pathname.startsWith(`/${l}/`),
  );
}
