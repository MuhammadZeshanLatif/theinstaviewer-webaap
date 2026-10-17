"use client";

import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import AdUnit from "@/components/AdUnit";
import { ResultPanel, ResultSkeleton, useMediaDownload } from "@/components/MediaDownload";
import s from "./DownloaderTool.module.css";

const TAB_ICONS = {
  video: "fa-video",
  photo: "fa-image",
  reels: "fa-film",
  story: "fa-book-open",
  album: "fa-images",
};

const TAB_IMAGES = {
  video: "/assets/images/pics/instagram-service-video-thumbnail.webp",
  photo: "/assets/images/pics/10.webp",
  reels: "/assets/images/pics/17.webp",
  story: "/assets/images/pics/instagram-stories-viewer-highlights.webp",
  album: "/assets/images/blog/carosal-trends-images/carosal-trends.webp",
};

const STEP_ICONS = ["fa-link", "fa-paste", "fa-cloud-arrow-down"];
const FEATURE_ICONS = ["fa-video", "fa-image", "fa-film", "fa-clock-rotate-left", "fa-images", "fa-circle-play"];
const BENEFIT_ICONS = ["fa-bolt", "fa-mobile-screen-button", "fa-wand-magic-sparkles", "fa-user-shield", "fa-lock", "fa-gift"];
const INFO_ICONS = ["fa-arrow-pointer", "fa-globe", "fa-scale-balanced"];

// ── Main component ─────────────────────────────────────────────────────────────
const TABS = ["video", "photo", "reels", "story", "album"];

export default function DownloaderTool({ content }) {
  const [activeTab, setActiveTab]   = useState("video");
  const [openFaqs, setOpenFaqs]     = useState({ 0: true });
  const [url, setUrl]               = useState("");
  const { loading, result, error, download } = useMediaDownload(content.hero);
  const resultRef = useRef(null);

  useEffect(() => {
    if (!loading || !resultRef.current) return;
    setTimeout(() => {
      const top = resultRef.current.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top, behavior: "smooth" });
    }, 60);
  }, [loading]);

  useEffect(() => {
    if (!result || !resultRef.current) return;
    setTimeout(() => {
      const top = resultRef.current.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top, behavior: "smooth" });
    }, 120);
  }, [result]);

  const toggleFaq = (idx) => {
    setOpenFaqs((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleDownload = () => download(url);

  const faqMid = Math.ceil(content.faqs.length / 2);
  const faqColumns = [content.faqs.slice(0, faqMid), content.faqs.slice(faqMid)];

  return (
    <main className={s.wrap} id="main-content">

      {/* Hero + primary tool */}
      <section className={s.hero} aria-labelledby="downloader-title">
        <div>
          <header>
            <h1 id="downloader-title">{content.hero.title}</h1>
            <p className={s.heroCopy}>
              {content.hero.copy}
            </p>
          </header>
          <form
            className={s.searchBox}
            role="search"
            aria-label={content.hero.formLabel}
            onSubmit={(e) => {
              e.preventDefault();
              handleDownload();
            }}
          >
            <div className={s.inputBox}>
              <label htmlFor="instagram-url" className="visually-hidden">{content.hero.inputLabel}</label>
              <i className="fas fa-link" aria-hidden="true" style={{ width: 24, fontSize: 18, color: "#8f67ff", textAlign: "center" }} />
              <input
                id="instagram-url"
                name="instagram-url"
                type="url"
                inputMode="url"
                autoComplete="off"
                placeholder={content.hero.placeholder}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={loading}
              />
            </div>
            <button
              type="submit"
              className={s.downloadBtn}
              disabled={loading || !url.trim()}
            >
              {loading
                ? <span className="spinner-border spinner-border-sm" role="status" aria-label={content.hero.loading} />
                : (
                  <>
                    <i className="fas fa-download" aria-hidden="true" style={{ fontSize: 18 }} />
                    <span>{content.hero.download}</span>
                  </>
                )}
            </button>
          </form>

          {error && (
            <div className={s.errorBox} role="alert">
              <i className="fas fa-exclamation-circle" aria-hidden="true" />
              <p style={{ margin: 0 }}>{error}</p>
            </div>
          )}

          <ul className={`${s.heroBadges} ${s.listReset}`} aria-label={content.hero.formLabel}>
            {content.hero.badges.map((label) => (
              <li key={label} className={s.badge}>
                <i className="fas fa-circle-check" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <aside className={`${s.heroRight} ${s.card}`} aria-label="Supported content types preview">
          <nav className={s.previewTabs} aria-label="Content type tabs">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                className={`${s.tab}${activeTab === t ? ` ${s.tabActive}` : ""}`}
                aria-pressed={activeTab === t}
                onClick={() => setActiveTab(t)}
              >
                <i className={`fas ${TAB_ICONS[t]}`} aria-hidden="true" style={{ width: 36, height: 36, fontSize: 22, display: "grid", placeItems: "center" }} />
                <span>{content.hero.tabs[t]}</span>
              </button>
            ))}
          </nav>
          <div className={s.thumbStrip} role="group" aria-label="Content preview thumbnails">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                className={`${s.thumb}${activeTab === t ? ` ${s.thumbActive}` : ""}`}
                aria-pressed={activeTab === t}
                aria-label={content.hero.tabs[t]}
                onClick={() => setActiveTab(t)}
              >
                <Image
                  src={TAB_IMAGES[t]}
                  width={320}
                  height={440}
                  sizes="(max-width: 640px) 45vw, (max-width: 1180px) 28vw, 120px"
                  alt=""
                  aria-hidden="true"
                />
                <span className={s.thumbShade} aria-hidden="true" />
                <span className={s.thumbLabel}>{content.hero.tabs[t]}</span>
              </button>
            ))}
          </div>
        </aside>
      </section>

      {(loading || result) && (
        <section
          ref={resultRef}
          aria-live="polite"
          aria-busy={loading}
          aria-labelledby="result-heading"
          style={{ scrollMarginTop: 90, padding: "32px 0 8px" }}
        >
          <h2 id="result-heading" className="visually-hidden">{content.hero.resultHeading}</h2>
          <div style={{ maxWidth: 620, margin: "0 auto" }}>
            {loading ? <ResultSkeleton /> : <ResultPanel result={result} labels={content.hero} />}
          </div>
        </section>
      )}

      <aside aria-label="Advertisement">
        <AdUnit />
      </aside>

      {/* Introduction */}
      <section className={`${s.section} ${s.introBlock} ${s.textCenter}`} aria-labelledby="intro-heading">
        <h2 id="intro-heading">{content.intro.heading}</h2>
        {content.intro.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </section>

      {/* How It Works */}
      <section className={s.section} aria-labelledby="how-it-works-heading">
        <h2 id="how-it-works-heading" className={s.textCenter}>{content.howToHeading}</h2>
        <ol className={`${s.stepsGrid} ${s.listReset}`}>
          {content.steps.map(({ title, desc }, index) => {
            const n = index + 1;
            const cls = n === 3 ? s.countPink : s.countBlue;
            const circleCls = n === 3 ? s.pinkBg : s.purpleBg;
            return (
            <li key={n}>
              <article className={`${s.infoCard} ${s.card}`}>
                <span className={`${s.count} ${cls}`} aria-hidden="true">{n}</span>
                <div className={`${s.iconCircle} ${circleCls}`} aria-hidden="true">
                  <i className={`fas ${STEP_ICONS[index]}`} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            </li>
            );
          })}
        </ol>
      </section>

      {/* Key Features */}
      <section className={s.section} aria-labelledby="features-heading">
        <h2 id="features-heading" className={s.textCenter}>{content.featuresHeading}</h2>
        <ul className={`${s.featureGrid} ${s.listReset}`}>
          {content.features.map(({ title, desc }, index) => (
            <li key={title}>
              <article className={`${s.featureCard} ${s.card}`}>
                <div className={s.smallIcon} aria-hidden="true">
                  <i className={`fas ${FEATURE_ICONS[index % FEATURE_ICONS.length]}`} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            </li>
          ))}
        </ul>
      </section>

      {/* Benefits */}
      <section className={s.section} aria-labelledby="benefits-heading">
        <h2 id="benefits-heading" className={s.textCenter}>{content.benefitsHeading}</h2>
        <ul className={`${s.benefitGrid} ${s.listReset}`}>
          {content.benefits.map(({ title, desc }, index) => (
            <li key={title}>
              <article className={`${s.benefit} ${s.card}`}>
                <div className={s.tinyIcon} aria-hidden="true">
                  <i className={`fas ${BENEFIT_ICONS[index % BENEFIT_ICONS.length]}`} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            </li>
          ))}
        </ul>
      </section>

      {/* Supported content types */}
      <section className={s.section} aria-labelledby="content-types-heading">
        <h2 id="content-types-heading" className={s.textCenter}>{content.contentTypesHeading}</h2>
        <ul className={`${s.pillRow} ${s.listReset}`}>
          {content.contentTypes.map((label, index) => (
            <li key={label} className={s.pill}>
              <i className={`fas ${FEATURE_ICONS[index % FEATURE_ICONS.length]}`} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </section>

      {/* Device compatibility */}
      <section className={`${s.section} ${s.deviceSection}`} aria-labelledby="devices-heading">
        <figure className={`${s.deviceImage} ${s.card}`}>
          <Image
            src="/assets/images/about-images/instagram-story-viewer.webp"
            width={1536}
            height={1024}
            sizes="(max-width: 1180px) 90vw, 46vw"
            alt=""
            aria-hidden="true"
          />
        </figure>
        <div>
          <h2 id="devices-heading">{content.devices.heading}</h2>
          <div className={s.deviceCopy}>
            {content.devices.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          <ul className={`${s.platformList} ${s.listReset}`} aria-label="Supported platforms">
            {content.devices.platforms.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className={s.section} aria-labelledby="why-choose-heading">
        <h2 id="why-choose-heading" className={s.textCenter}>{content.whyHeading}</h2>
        <ul className={`${s.tripleGrid} ${s.listReset}`}>
          {content.info.map(({ title, desc }, index) => (
            <li key={title}>
              <article className={`${s.tripleCard} ${s.card}`}>
                <header className={s.tripleHead}>
                  <span className={s.tripleIconSlot} aria-hidden="true">
                    <i className={`fas ${INFO_ICONS[index % INFO_ICONS.length]}`} />
                  </span>
                  <h3>{title}</h3>
                </header>
                <p>{desc}</p>
              </article>
            </li>
          ))}
        </ul>
      </section>

      {/* FAQs */}
      <section className={s.section} aria-labelledby="faq-heading">
        <h2 id="faq-heading" className={s.textCenter}>{content.faqHeading}</h2>
        <div className={s.faqGrid}>
          {faqColumns.map((list, side) => (
            <ul key={side} className={`${s.faqCol} ${s.listReset}`}>
              {list.map(({ q, a }, idx) => {
                const globalIdx = side === 0 ? idx : idx + faqMid;
                const open = !!openFaqs[globalIdx];
                const panelId = `faq-panel-${globalIdx}`;
                const headingId = `faq-heading-${globalIdx}`;
                return (
                  <li key={globalIdx}>
                    <article className={`${s.faqItem}${open ? ` ${s.faqOpen}` : ""}`}>
                      <h3 id={headingId} className={s.faqHeading}>
                        <button
                          type="button"
                          className={s.faqQ}
                          aria-expanded={open}
                          aria-controls={panelId}
                          onClick={() => toggleFaq(globalIdx)}
                        >
                          {q}
                        </button>
                      </h3>
                      <div id={panelId} className={s.faqA} role="region" aria-labelledby={headingId}>
                        <p>{a}</p>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </section>

    </main>
  );
}
