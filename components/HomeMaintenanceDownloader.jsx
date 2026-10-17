"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ResultPanel, ResultSkeleton, isMediaUrl, useMediaDownload } from "@/components/MediaDownload";
import { getDownloaderContent } from "@/lib/downloaderContent";
import { localePath } from "@/lib/i18n/routing";
import { getStoryMaintenanceNotice } from "@/lib/maintenanceNotice";

/**
 * Stand-in for HomeViewerSection while the Story Viewer is under maintenance.
 * Reuses the hero #usernameInput / #searchBtn as a media-link downloader and
 * shows a maintenance notice under the search box. Everything is client-side,
 * so the server-rendered homepage HTML (SEO copy, schema) stays unchanged.
 * To restore the viewer, render HomeViewerSection again in HomeViewerWrapper.
 */
export default function HomeMaintenanceDownloader({ locale }) {
  const notice = getStoryMaintenanceNotice(locale);
  const labels = getDownloaderContent(locale).hero;
  const { loading, result, error, setError, download } = useMediaDownload(labels);
  const [noticeRoot, setNoticeRoot] = useState(null);
  const sectionRef = useRef(null);

  useEffect(() => {
    const btn   = document.getElementById("searchBtn");
    const input = document.getElementById("usernameInput");
    if (!btn || !input) return;

    // Swap the hero copy to match what the box does now; restored on unmount.
    const label = btn.querySelector("[data-i18n]") || btn;
    const original = {
      placeholder: input.placeholder,
      ariaLabel: input.getAttribute("aria-label"),
      button: label.textContent,
    };
    input.placeholder = notice.placeholder;
    input.setAttribute("aria-label", notice.placeholder);
    label.textContent = notice.button;

    const box = input.closest(".search-container, form") || input.parentElement;
    const root = document.createElement("div");
    root.id = "story-maintenance-notice";
    box.parentNode.insertBefore(root, box.nextSibling);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNoticeRoot(root);

    const trigger = () => {
      const value = input.value.trim();
      if (!value) return;
      if (!isMediaUrl(value)) {
        setError(notice.usernameHint);
        return;
      }
      download(value);
    };
    const onClick = (e) => {
      e.preventDefault();
      trigger();
    };
    const onKeyDown = (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      trigger();
    };

    btn.addEventListener("click", onClick);
    input.addEventListener("keydown", onKeyDown);
    return () => {
      btn.removeEventListener("click", onClick);
      input.removeEventListener("keydown", onKeyDown);
      input.placeholder = original.placeholder;
      if (original.ariaLabel === null) input.removeAttribute("aria-label");
      else input.setAttribute("aria-label", original.ariaLabel);
      label.textContent = original.button;
      root.remove();
      setNoticeRoot(null);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  useEffect(() => {
    if ((!loading && !result) || !sectionRef.current) return;
    const id = setTimeout(() => {
      const top = sectionRef.current.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top, behavior: "smooth" });
    }, loading ? 60 : 120);
    return () => clearTimeout(id);
  }, [loading, result]);

  return (
    <>
      {noticeRoot && createPortal(
        <div style={{ maxWidth: 760, margin: "14px auto 0", textAlign: "start" }}>
          <div
            role="status"
            style={{
              display: "flex", gap: 12, alignItems: "flex-start",
              background: "#fff8e6", border: "1px solid #f3d27a", color: "#5c4400",
              borderRadius: 12, padding: "12px 16px", fontSize: 14, lineHeight: 1.5,
            }}
          >
            <i className="fas fa-screwdriver-wrench" aria-hidden="true" style={{ marginTop: 3, color: "#b07d00" }} />
            <div>
              <strong style={{ display: "block", marginBottom: 2 }}>{notice.title}</strong>
              <span>{notice.body} </span>
              <a href={localePath(locale, "instagram-downloader")} style={{ color: "#7a4f00", fontWeight: 600, textDecoration: "underline" }}>
                {notice.link}
              </a>
            </div>
          </div>
          {error && !loading && (
            <div
              role="alert"
              style={{
                display: "flex", gap: 10, alignItems: "flex-start", marginTop: 10,
                background: "#fdecec", border: "1px solid #f3b4b4", color: "#8a1c1c",
                borderRadius: 12, padding: "10px 16px", fontSize: 14,
              }}
            >
              <i className="fas fa-exclamation-circle" aria-hidden="true" style={{ marginTop: 3 }} />
              <p style={{ margin: 0 }}>{error}</p>
            </div>
          )}
        </div>,
        noticeRoot,
      )}

      {(loading || result) && (
        <section
          ref={sectionRef}
          aria-live="polite"
          aria-busy={loading}
          aria-label={labels.resultHeading}
          style={{ scrollMarginTop: 90, padding: "32px 16px 8px" }}
        >
          <div style={{ maxWidth: 620, margin: "0 auto" }}>
            {loading ? <ResultSkeleton /> : <ResultPanel result={result} labels={labels} />}
          </div>
        </section>
      )}
    </>
  );
}
