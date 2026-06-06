import { isValidLocale, defaultLocale } from "./config";

export function stripLocaleFromPathname(pathname, locale) {
  const prefix = `/${locale}`;
  if (pathname === prefix || pathname === `${prefix}/`) {
    return "/";
  }
  if (pathname.startsWith(`${prefix}/`)) {
    return pathname.slice(prefix.length);
  }
  return pathname;
}

export function getLocaleSwitchHref(targetLocale, pathname) {
  const safeLocale = isValidLocale(targetLocale) ? targetLocale : defaultLocale;
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length > 0 && isValidLocale(segments[0])) {
    segments[0] = safeLocale;
  } else {
    return `/${safeLocale}`;
  }

  return `/${segments.join("/")}`;
}
