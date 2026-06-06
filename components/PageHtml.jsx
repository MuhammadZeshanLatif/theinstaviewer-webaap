"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { attachLanguageNavigation } from "@/lib/attachLanguageNav";
import { pushVisibleAdsenseSlots } from "@/lib/adsense";

export default function PageHtml({ html, className = "" }) {
  const containerRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();

  useLayoutEffect(() => {
    if (!containerRef.current || !html?.trim()) {
      return;
    }
    attachLanguageNavigation(containerRef.current, pathname, router);
    if (typeof window.bootLegacyApp === "function") {
      window.bootLegacyApp();
    }

    requestAnimationFrame(() => {
      pushVisibleAdsenseSlots(containerRef.current);
    });
  }, [html, pathname, router]);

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
