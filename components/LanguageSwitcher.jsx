"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { languageLabels, locales } from "@/lib/i18n/config";
import { localePath, stripLocaleFromPathname } from "@/lib/i18n/routing";

export default function LanguageSwitcher({ locale }) {
  const pathname = usePathname();

  const isBlogPage = pathname === "/blog" || pathname === "/blog/" || pathname.startsWith("/blog/");

  const pathHasLocale = locales.some(
    (l) => pathname === `/${l}` || pathname === `/${l}/` || pathname.startsWith(`/${l}/`),
  );
  const pathWithoutLocale = pathHasLocale ? stripLocaleFromPathname(pathname, locale) : "/";

  function switchHref(code) {
    if (pathWithoutLocale === "/") return localePath(code);
    const sub = pathWithoutLocale.replace(/^\/+|\/+$/g, "");
    return localePath(code, sub);
  }

  function handleBlogLocaleSwitch(e, code) {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent("blog-locale-change", { detail: { locale: code } }));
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
            {isBlogPage ? (
              <a
                className={`dropdown-item${code === locale ? " active" : ""}`}
                href="#"
                data-lang={code}
                onClick={(e) => handleBlogLocaleSwitch(e, code)}
              >
                {languageLabels[code]}
              </a>
            ) : (
              <Link
                className={`dropdown-item${code === locale ? " active" : ""}`}
                href={switchHref(code)}
                data-lang={code}
                scroll={false}
              >
                {languageLabels[code]}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </li>
  );
}
