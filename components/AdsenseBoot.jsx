"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { pushVisibleAdsenseSlots } from "@/lib/adsense";

export default function AdsenseBoot() {
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;
    let resizeTimer;

    const schedulePush = () => {
      if (cancelled) {
        return;
      }
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!cancelled) {
            pushVisibleAdsenseSlots(document);
          }
        });
      });
    };

    schedulePush();

    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(schedulePush, 200);
    };

    window.addEventListener("resize", onResize);

    const intersection = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          schedulePush();
        }
      },
      { threshold: 0.01 }
    );

    document.querySelectorAll("ins.adsbygoogle").forEach((slot) => intersection.observe(slot));

    const mutation = new MutationObserver(schedulePush);
    mutation.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelled = true;
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      intersection.disconnect();
      mutation.disconnect();
    };
  }, [pathname]);

  return null;
}
