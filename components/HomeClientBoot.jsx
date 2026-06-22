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

export default function HomeClientBoot() {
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
          if (document.querySelector(".hero-image")) {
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
  }, [pathname]);

  return null;
}
