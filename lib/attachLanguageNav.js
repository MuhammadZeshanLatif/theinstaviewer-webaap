import { getLocaleSwitchHref } from "@/lib/i18n/routing";
import { isValidLocale } from "@/lib/i18n/config";

export function attachLanguageNavigation(container, pathname, router) {
  const items = container.querySelectorAll(".dropdown-menu .dropdown-item[data-lang]");
  items.forEach((item) => {
    if (item.dataset.localeBound === "true") {
      return;
    }
    item.dataset.localeBound = "true";

    const lang = item.getAttribute("data-lang");
    const normalizedLang = lang === "pt-BR" ? "pt" : lang;

    if (!isValidLocale(normalizedLang)) {
      return;
    }

    const href = getLocaleSwitchHref(normalizedLang, pathname);
    item.setAttribute("href", href);

    item.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      router.push(href, { scroll: false });
    });
  });
}
