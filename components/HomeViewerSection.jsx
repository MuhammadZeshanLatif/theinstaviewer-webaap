"use client";

import { useEffect, useRef } from "react";
import {
  ShimmerCSS, ProfileSkeleton, ProfileCard,
  TabNav, useViewerState,
} from "@/components/viewer/ViewerShared";

export default function HomeViewerSection() {
  const sectionRef  = useRef(null);
  const autoScrollRef = useRef(null);   // holds the cancel fn of an active auto-scroll
  const {
    searchLoading, profileEnriching, error, profile, activeTab, tabData,
    search, clickTab, retrySearch, renderTabContent,
  } = useViewerState();

  // Keeps re-correcting the scroll toward the results while they load in
  // (content grows asynchronously, so a single scroll stops short).
  // Stops as soon as the user scrolls/zooms themselves so we never fight them.
  const startAutoScroll = () => {
    // Cancel any previous run first
    if (autoScrollRef.current) autoScrollRef.current();

    let cancelled   = false;
    let stableCount = 0;
    const start     = Date.now();
    const MAX_MS    = 6000;   // keep trying for up to 6s while data loads
    const OFFSET    = 80;     // leave room for the sticky header

    const cancel = () => {
      if (cancelled) return;
      cancelled = true;
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchmove", cancel);
      window.removeEventListener("keydown", onKey);
      autoScrollRef.current = null;
    };
    autoScrollRef.current = cancel;

    // Only treat scroll-affecting keys as a manual takeover
    const SCROLL_KEYS = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Spacebar"];
    const onKey = (e) => { if (SCROLL_KEYS.includes(e.key)) cancel(); };

    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchmove", cancel, { passive: true });
    window.addEventListener("keydown", onKey);

    const tick = () => {
      if (cancelled || !sectionRef.current) { cancel(); return; }

      const top = Math.max(
        0,
        sectionRef.current.getBoundingClientRect().top + window.scrollY - OFFSET
      );

      if (Math.abs(window.scrollY - top) > 4) {
        window.scrollTo({ top, behavior: "smooth" });
        stableCount = 0;
      } else {
        stableCount++;
      }

      // Reached the target and it stopped moving → we're done
      if (stableCount >= 3) { cancel(); return; }
      if (Date.now() - start < MAX_MS) setTimeout(tick, 250);
      else cancel();
    };

    tick();
  };

  // Hook into the existing home page search button and input field
  useEffect(() => {
    const btn   = document.getElementById("searchBtn");
    const input = document.getElementById("usernameInput");
    if (!btn || !input) return;

    const trigger = () => {
      const value = input.value.trim();
      if (!value) return;
      search(value);
      startAutoScroll();
    };

    const onKeyDown = (e) => { if (e.key === "Enter") trigger(); };

    btn.addEventListener("click", trigger);
    input.addEventListener("keydown", onKeyDown);
    return () => {
      btn.removeEventListener("click", trigger);
      input.removeEventListener("keydown", onKeyDown);
      if (autoScrollRef.current) autoScrollRef.current();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showResults = (profile || searchLoading) && !error;

  return (
    <div ref={sectionRef}>
      <ShimmerCSS />

      {/* Error */}
      {error && !searchLoading && (
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6 text-center py-4">
              <i className="fas fa-user-slash fa-2x d-block mb-3 text-danger opacity-75" />
              <p className="fw-semibold mb-2" style={{ fontSize: "16px" }}>{error}</p>
              <p className="text-muted small mb-3">Please check the username and try again.</p>
              <button className="btn btn-primary" onClick={retrySearch}>
                <i className="fas fa-redo me-2" />Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {(profile || searchLoading) && !error && (
        <section className="py-5" style={{ borderTop: "1px solid #f0f0f0" }}>
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-lg-10 col-xl-9">

                {/* Profile card */}
                {profile ? <ProfileCard data={profile} enriching={profileEnriching} /> : <ProfileSkeleton />}

                {/* Tabs */}
                {showResults && (
                  <>
                    <TabNav tabData={tabData} activeTab={activeTab} onTabClick={clickTab} />
                    <div>{renderTabContent(activeTab)}</div>
                  </>
                )}

              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
