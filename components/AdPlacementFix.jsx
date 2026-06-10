"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const TOP_BODY_AD_SELECTOR = [
  "body > ins.adsbygoogle",
  "body > div[id^='aswift_']",
  "body > div[id^='google_ads_iframe_']",
  "body > div.google-auto-placed",
].join(", ");

/**
 * Google Auto Ads sometimes inject units as the first child of <body>, above our
 * React header. Move those nodes to sit directly below the site header instead.
 */
export default function AdPlacementFix() {
  const pathname = usePathname();

  useEffect(() => {
    const header = document.querySelector("header.header");
    if (!header) return;

    const relocateTopAds = () => {
      const topAds = document.querySelectorAll(TOP_BODY_AD_SELECTOR);
      topAds.forEach((node) => {
        if (node === header || header.contains(node)) return;
        if (header.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING) {
          header.insertAdjacentElement("afterend", node);
        }
      });
    };

    relocateTopAds();

    const observer = new MutationObserver(relocateTopAds);
    observer.observe(document.body, { childList: true, subtree: false });

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
