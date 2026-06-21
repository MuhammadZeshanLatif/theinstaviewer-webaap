"use client";

import { usePathname } from "next/navigation";
import { languageLabels, locales } from "@/lib/i18n/config";
import { localePath, stripLocaleFromPathname } from "@/lib/i18n/routing";

export default function LanguageSwitcher({ locale }) {
  const pathname = usePathname();

  const pathHasLocale = locales.some(
    (l) => pathname === `/${l}` || pathname === `/${l}/` || pathname.startsWith(`/${l}/`),
  );
  const pathWithoutLocale = pathHasLocale ? stripLocaleFromPathname(pathname, locale) : "/";

  function switchHref(code) {
    if (pathWithoutLocale === "/") return localePath(code);
    const sub = pathWithoutLocale.replace(/^\/+|\/+$/g, "");
    return localePath(code, sub);
  }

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
            <a
              className={`dropdown-item${code === locale ? " active" : ""}`}
              href={switchHref(code)}
              data-lang={code}
            >
              {languageLabels[code]}
            </a>
          </li>
        ))}
      </ul>
    </li>
  );
}
