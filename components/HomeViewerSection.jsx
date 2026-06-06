"use client";

import { useEffect, useRef } from "react";
import {
  ShimmerCSS, ProfileSkeleton, ProfileCard,
  TabNav, useViewerState,
} from "@/components/viewer/ViewerShared";

export default function HomeViewerSection() {
  const sectionRef = useRef(null);
  const {
    searchLoading, error, profile, activeTab, tabData,
    search, clickTab, retrySearch, renderTabContent,
  } = useViewerState();

  // Hook into the existing home page search button and input field
  useEffect(() => {
    const btn   = document.getElementById("searchBtn");
    const input = document.getElementById("usernameInput");
    if (!btn || !input) return;

    const trigger = () => {
      const value = input.value.trim();
      if (!value) return;
      search(value);
      // Scroll to results section (sits right below the hero)
      setTimeout(() => {
        if (!sectionRef.current) return;
        const top = sectionRef.current.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: "smooth" });
      }, 150);
    };

    const onKeyDown = (e) => { if (e.key === "Enter") trigger(); };

    btn.addEventListener("click", trigger);
    input.addEventListener("keydown", onKeyDown);
    return () => {
      btn.removeEventListener("click", trigger);
      input.removeEventListener("keydown", onKeyDown);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showResults = profile || searchLoading;

  return (
    <div ref={sectionRef}>
      <ShimmerCSS />

      {/* Error */}
      {error && !searchLoading && (
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6 text-center py-4">
              <i className="fas fa-exclamation-circle fa-2x d-block mb-3 text-danger opacity-75" />
              <p className="text-muted mb-3">{error}</p>
              <button className="btn btn-primary" onClick={retrySearch}>
                <i className="fas fa-redo me-2" />Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {showResults && (
        <section className="py-5" style={{ borderTop: "1px solid #f0f0f0" }}>
          <div className="container">
            <div className="row justify-content-center">
              <div className="col-lg-10 col-xl-9">

                {/* Profile card */}
                {profile ? <ProfileCard data={profile} /> : <ProfileSkeleton />}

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
