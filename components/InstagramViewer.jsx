"use client";

import { useEffect, useRef } from "react";
import AdUnit from "@/components/AdUnit";
import s from "./InstagramViewer.module.css";
import {
  ShimmerCSS, ProfileSkeleton, ProfileCard,
  TabNav, useViewerState,
} from "@/components/viewer/ViewerShared";

const STEP_ICONS = ["fa-at", "fa-magnifying-glass", "fa-table-cells-large"];
const FEATURE_ICONS = ["fa-address-card", "fa-images", "fa-clock", "fa-film", "fa-download", "fa-mobile-screen-button"];

export default function InstagramViewer({ content }) {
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
    search(e.currentTarget.querySelector("input").value);
  };

  return (
    <main className={s.page} id="main-content">
      <ShimmerCSS />

      <section className={s.hero} aria-labelledby="viewer-title">
        <div className={s.heroIcon}><i className="fab fa-instagram" aria-hidden="true" /></div>
        <span className={s.eyebrow}>{content.hero.eyebrow}</span>
        <h1 id="viewer-title">{content.hero.title}</h1>
        <p className={s.heroCopy}>{content.hero.copy}</p>
        <form className={s.searchForm} onSubmit={handleSubmit}>
          <div className={s.searchBox}>
            <i className="fab fa-instagram" aria-hidden="true" />
            <label className="visually-hidden" htmlFor="profile-username">{content.hero.placeholder}</label>
            <input id="profile-username" type="text" placeholder={content.hero.placeholder} disabled={searchLoading} autoComplete="off" spellCheck={false} />
            <button type="submit" disabled={searchLoading}>
              {searchLoading ? <span className="spinner-border spinner-border-sm" role="status" /> : content.hero.search}
            </button>
          </div>
        </form>
        <p className={s.note}><i className="fas fa-shield-halved me-2" aria-hidden="true" />{content.hero.note}</p>
      </section>

      {error && !searchLoading && (
        <div className={s.error}>
          <i className="fas fa-user-slash fa-2x d-block mb-3 text-danger opacity-75" />
          <p className="fw-semibold mb-2">{error}</p>
          <p className="text-muted small mb-3">{content.hero.error}</p>
          <button className="btn btn-primary" onClick={retrySearch}><i className="fas fa-redo me-2" />{content.hero.retry}</button>
        </div>
      )}

      <div ref={resultsRef} className={s.results}><AdUnit /></div>

      {(profile || searchLoading) && !error && (
        <div className="row justify-content-center">
          <div className="col-lg-10 col-xl-9">
            {profile ? <ProfileCard data={profile} enriching={profileEnriching} /> : <ProfileSkeleton />}
            <TabNav tabData={tabData} activeTab={activeTab} onTabClick={clickTab} labels={content.tabs} />
            <div>{renderTabContent(activeTab)}</div>
          </div>
        </div>
      )}

      <section className={s.section}>
        <h2>{content.intro.heading}</h2>
        <div className={s.sectionLead}>{content.intro.paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
      </section>

      <section className={`${s.section} ${s.soft}`}>
        <h2>{content.howHeading}</h2>
        <ol className={`${s.grid3} list-unstyled`}>
          {content.steps.map(([title, text], index) => (
            <li key={title}><article className={`${s.card} ${s.step}`}><span className={s.stepNum}>{index + 1}</span><div className={s.cardIcon}><i className={`fas ${STEP_ICONS[index]}`} /></div><h3>{title}</h3><p>{text}</p></article></li>
          ))}
        </ol>
      </section>

      <section className={s.section}>
        <h2>{content.featuresHeading}</h2>
        <div className={s.gridFeatures}>
          {content.features.map(([title, text], index) => <article className={s.card} key={title}><div className={s.cardIcon}><i className={`fas ${FEATURE_ICONS[index]}`} /></div><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>

      {[content.limits, content.responsible].map((section, index) => (
        <section className={`${s.section}${index === 0 ? ` ${s.soft}` : ""}`} key={section.heading}><h2>{section.heading}</h2><div className={s.sectionLead}>{section.paragraphs.map((p) => <p key={p}>{p}</p>)}</div></section>
      ))}

      <section className={`${s.section} ${s.soft}`}>
        <h2>{content.faqHeading}</h2>
        <div className={s.faqGrid}>{content.faqs.map(([q, a]) => <article className={s.card} key={q}><h3>{q}</h3><p>{a}</p></article>)}</div>
      </section>
    </main>
  );
}
