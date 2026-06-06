"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { languageLabels, locales } from "@/lib/i18n/config";
import { stripLocaleFromPathname } from "@/lib/i18n/routing";

export default function LanguageSwitcher({ locale }) {
  const pathname = usePathname();

  // Pages without a locale prefix (e.g. /blog/...) have no localized variant.
  // Keep the user on the same page when they switch language there.
  const pathHasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  const pathWithoutLocale = pathHasLocale ? stripLocaleFromPathname(pathname, locale) : null;

  return (
    <li className="nav-item dropdown">
      <a
        className="nav-link dropdown-toggle"
        href="#"
        id="languageDropdown"
        role="button"
        data-bs-toggle="dropdown"
        aria-expanded="false"
      >
        <i className="fas fa-globe me-1"></i>
        <span id="currentLanguageName">{languageLabels[locale]}</span>
      </a>
      <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="languageDropdown">
        {locales.map((code) => (
          <li key={code}>
            <Link
              className={`dropdown-item${code === locale ? " active" : ""}`}
              href={
                pathWithoutLocale === null
                  ? pathname                                              // blog — stay on same page
                  : `/${code}${pathWithoutLocale === "/" ? "" : pathWithoutLocale}`  // locale page — switch normally
              }
              data-lang={code}
              scroll={false}
            >
              {languageLabels[code]}
            </Link>
          </li>
        ))}
      </ul>
    </li>
  );
}
