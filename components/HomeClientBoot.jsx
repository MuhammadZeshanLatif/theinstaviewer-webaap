"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { locales } from "@/lib/i18n/config";

function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(script);
  });
}

function isLocaleHomePath(pathname) {
  const segments = pathname.split("/").filter(Boolean);
  return segments.length === 1 && locales.includes(segments[0]);
}

const MOCKUP_LOCALES = new Set(["es", "fr", "it", "ar", "tr", "vi"]);

export default function HomeClientBoot({ locale }) {
  const pathname = usePathname();
  const homeScriptsReady = useRef(false);

  useEffect(() => {
    if (!isLocaleHomePath(pathname)) {
      return;
    }

    const boot = async () => {
      try {
        if (!homeScriptsReady.current) {
          await loadScript("https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js");
          await loadScript("/assets/js/api.js?v=1.3");
          if (MOCKUP_LOCALES.has(locale) && document.querySelector(".hero-image")) {
            await loadScript("/assets/js/hero-mockup.js");
          }
          await loadScript("/assets/js/hero-influencer-carousel.js");
          await loadScript("/assets/js/blog.js");
          homeScriptsReady.current = true;
        }

        if (typeof window.bootLegacyApp === "function") {
          window.bootLegacyApp();
        }

        if (typeof window.autoUpdateLatestArticlesCarousel === "function") {
          window.autoUpdateLatestArticlesCarousel();
        }
      } catch (error) {
        console.error("Home scripts boot failed:", error);
      }
    };

    boot();
  }, [locale, pathname]);

  useEffect(() => {
    if (!isLocaleHomePath(pathname)) {
      return;
    }

    const onChipClick = (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const button = event.target.closest(".chip-btn");
      const container = button?.closest(".chips-container");
      if (!button || !container || container.dataset.initialized === "true") {
        return;
      }

      const username = button.dataset.username;
      const input = document.getElementById("usernameInput");
      const searchButton = document.getElementById("searchBtn");
      if (!username || !input || !searchButton) {
        return;
      }

      input.value = username;
      container.querySelectorAll(".chip-btn").forEach((chip) => {
        chip.classList.toggle("active", chip === button);
      });
      searchButton.click();
    };

    document.addEventListener("click", onChipClick);
    return () => document.removeEventListener("click", onChipClick);
  }, [pathname]);

  return null;
}
