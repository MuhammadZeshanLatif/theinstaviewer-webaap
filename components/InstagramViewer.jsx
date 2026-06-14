"use client";

import { useEffect, useRef } from "react";
import AdUnit from "@/components/AdUnit";
import {
  ShimmerCSS, ProfileSkeleton, ProfileCard,
  TabNav, TABS, IDLE, LOAD,
  useViewerState,
} from "@/components/viewer/ViewerShared";

export default function InstagramViewer() {
  const {
    searchLoading, profileEnriching, error, profile, activeTab, tabData,
    search, clickTab, retrySearch, renderTabContent,
  } = useViewerState();

  const resultsRef = useRef(null);

  useEffect(() => {
    if ((searchLoading || profile) && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [searchLoading, profile]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const input = e.currentTarget.querySelector("input");
    search(input.value);
  };

  return (
    <div className="container py-5">
      <ShimmerCSS />

      {/* ── Search ── */}
      <div className="row justify-content-center mb-5">
        <div className="col-md-8 col-lg-6 text-center">
          <div className="mb-3" style={{ fontSize: "48px" }}>
            <i className="fab fa-instagram" style={{ color: "#e1306c" }} />
          </div>
          <h1 className="h3 fw-bold mb-2">Instagram Profile Viewer</h1>
          <p className="text-muted mb-4">
            View &amp; download stories, posts, reels and highlights from any public Instagram profile.
          </p>
          <form onSubmit={handleSubmit}>
            <div className="input-group input-group-lg shadow-sm">
              <span className="input-group-text bg-white border-end-0">
                <i className="fab fa-instagram" style={{ color: "#e1306c" }} />
              </span>
              <input
                type="text"
                className="form-control border-start-0 border-end-0 ps-0"
                placeholder="username or @username"
                disabled={searchLoading}
                autoComplete="off"
                spellCheck={false}
              />
              <button
                className="btn btn-lg text-white fw-semibold border-0"
                type="submit"
                disabled={searchLoading}
                style={{ background: "linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045)", minWidth: "110px" }}
              >
                {searchLoading
                  ? <span className="spinner-border spinner-border-sm" role="status" />
                  : "Search"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* ── Error ── */}
      {error && !searchLoading && (
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6 text-center">
            <i className="fas fa-user-slash fa-2x d-block mb-3 text-danger opacity-75" />
            <p className="fw-semibold mb-2" style={{ fontSize: "16px" }}>{error}</p>
            <p className="text-muted small mb-3">Please check the username and try again.</p>
            <button className="btn btn-primary" onClick={retrySearch}>
              <i className="fas fa-redo me-2" />Try Again
            </button>
          </div>
        </div>
      )}

      {/* ── Mid-page ad ── */}
      <div ref={resultsRef}>
        <AdUnit />
      </div>

      {/* ── Results ── */}
      {(profile || searchLoading) && !error && (
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            {profile ? <ProfileCard data={profile} enriching={profileEnriching} /> : <ProfileSkeleton />}
            {(profile || searchLoading) && (
              <ViewerTabs
                tabData={tabData}
                activeTab={activeTab}
                onTabClick={clickTab}
                renderContent={renderTabContent}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ViewerTabs({ tabData, activeTab, onTabClick, renderContent }) {
  return (
    <>
      <TabNav tabData={tabData} activeTab={activeTab} onTabClick={onTabClick} />
      <div>{renderContent(activeTab)}</div>
    </>
  );
}
