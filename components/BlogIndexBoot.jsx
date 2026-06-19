"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === "true") {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error(`Failed to load ${src}`)), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve();
    };
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(script);
  });
}

function isBlogIndexPath(pathname) {
  return pathname === "/blog" || pathname === "/blog/" || /^\/[a-z]{2}(-[A-Z]{2})?\/blog\/?$/.test(pathname);
}

export default function BlogIndexBoot() {
  const pathname = usePathname();

  useEffect(() => {
    if (!isBlogIndexPath(pathname)) {
      return;
    }

    let cancelled = false;

    const boot = async () => {
      try {
        await loadScript("/assets/js/blog.js");
        if (cancelled) {
          return;
        }

        requestAnimationFrame(() => {
          if (cancelled) {
            return;
          }
          if (typeof window.bootBlogPage === "function") {
            window.bootBlogPage();
          }
        });
      } catch (error) {
        console.error("Blog index boot failed:", error);
      }
    };

    boot();

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return null;
}
