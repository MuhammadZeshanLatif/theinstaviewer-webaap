"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { attachLanguageNavigation } from "@/lib/attachLanguageNav";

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

function initLatestArticles() {
  if (typeof window.autoUpdateLatestArticlesCarousel === "function") {
    window.autoUpdateLatestArticlesCarousel();
    return;
  }

  fetch("/components/latest-article.html", { cache: "force-cache" })
    .then((r) => {
      if (!r.ok) throw new Error(`Component not found: ${r.status}`);
      return r.text();
    })
    .then((html) => {
      const target = document.getElementById("latest-article");
      if (!target) return;
      target.innerHTML = html;
      const container = document.querySelector("#latest-article .trending-swiper");
      if (container && window.Swiper) {
        new window.Swiper(container, {
          slidesPerView: 1,
          spaceBetween: 20,
          loop: true,
          pagination: {
            el: container.querySelector(".swiper-pagination"),
            clickable: true,
          },
          breakpoints: {
            768: { slidesPerView: 2 },
            992: { slidesPerView: 3 },
          },
        });
      }
    })
    .catch((e) => {
      console.error("Latest-article load failed:", e);
    });
}

export default function RawHtmlSection({ html, className, loadLegacyScripts = false }) {
  const containerRef = useRef(null);
  const initializedRef = useRef(false);
  const pathname = usePathname();
  const router = useRouter();

  useLayoutEffect(() => {
    if (!containerRef.current || !html?.trim()) {
      return;
    }

    attachLanguageNavigation(containerRef.current, pathname, router);

    if (!loadLegacyScripts) {
      if (typeof window.bootLegacyApp === "function") {
        window.bootLegacyApp();
      }
      return;
    }

    if (initializedRef.current) {
      if (typeof window.bootLegacyApp === "function") {
        window.bootLegacyApp();
      }
      return;
    }

    initializedRef.current = true;

    const boot = async () => {
      try {
        await loadScript("https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js");
        await loadScript("https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js");
        await loadScript("/assets/js/main.js?v=1.3");
        await loadScript("/assets/js/api.js?v=1.3");
        await loadScript("/assets/js/hero-influencer-carousel.js");
        await loadScript("/assets/js/blog.js");

        if (typeof window.bootLegacyApp === "function") {
          window.bootLegacyApp();
        }

        setTimeout(initLatestArticles, 500);
      } catch (error) {
        console.error("Failed to boot legacy scripts:", error);
      }
    };

    boot();
  }, [html, loadLegacyScripts, pathname, router]);

  if (!html?.trim()) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className={className}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
