"use client";

import { useEffect, useRef } from "react";

/**
 * Renders a single Google AdSense display unit.
 * AdsenseBoot already fires a global push for visible slots on each page load/
 * navigation, so this component only needs to push once on first mount.
 */
export default function AdUnit({
  slot       = "5578896826",
  client     = "ca-pub-7120092717820361",
  format     = "auto",
  responsive = true,
  reservedHeight = 280,
  style      = {},
  className  = "",
}) {
  const insRef = useRef(null);
  const pushed = useRef(false);

  useEffect(() => {
    if (pushed.current) return;
    if (!insRef.current) return;

    const w = insRef.current.offsetWidth || insRef.current.parentElement?.offsetWidth || 0;
    if (w < 1) return;

    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore duplicate-push errors
    }
  }, []);

  return (
    <div
      className={`ad-banner my-3 ${className}`}
      style={{ minHeight: reservedHeight, ...style }}
    >
      <div className="container">
        <div className="ad-placeholder text-center" style={{ minHeight: reservedHeight }}>
          <ins
            ref={insRef}
            className="adsbygoogle"
            style={{ display: "block" }}
            data-ad-client={client}
            data-ad-slot={slot}
            data-ad-format={format}
            data-full-width-responsive={responsive ? "true" : "false"}
          />
        </div>
      </div>
    </div>
  );
}
