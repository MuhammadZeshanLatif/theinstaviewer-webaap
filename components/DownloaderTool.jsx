"use client";

import { useState, useRef, useEffect } from "react";
import AdUnit from "@/components/AdUnit";
import s from "./DownloaderTool.module.css";

// All scraping and media-proxying is served by the Python scraper backend
// directly (no Next.js API routes — the frontend is a static export).
const BACKEND_BASE = "https://api.theinstaviewer.com/api/v2";
const PROXY_BASE = `${BACKEND_BASE}/proxy`;

const proxy = (url) =>
  url ? `${PROXY_BASE}?url=${encodeURIComponent(url)}` : "";
const directCdn = (url) => url || "";
const dlUrl = (url) => url || "";

const fetchMediaByUrl = (mediaUrl) =>
  fetch(`${BACKEND_BASE}/fetch?target=${encodeURIComponent(mediaUrl)}&type=url`);

const TAB_ICONS = {
  video: "fa-video",
  photo: "fa-image",
  reels: "fa-film",
  story: "fa-book-open",
  album: "fa-images",
};

// ── DownloadBtn ───────────────────────────────────────────────────────────────
function DownloadBtn({ url, filename, label = "Download" }) {
  const [busy, setBusy] = useState(false);
  const handle = async () => {
    if (busy || !url) return;
    setBusy(true);
    try {
      const res = await fetch(dlUrl(url));
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      alert("Download failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <button type="button" className="btn btn-primary d-flex align-items-center gap-2" onClick={handle} disabled={busy}>
      {busy
        ? <span className="spinner-border spinner-border-sm" role="status" />
        : <i className="fas fa-download" aria-hidden="true" />}
      {label}
    </button>
  );
}

// ── ResultSkeleton — LinkedIn-style ──────────────────────────────────────────
function ResultSkeleton() {
  return (
    <div className={s.resultCard} style={{ padding: 0, overflow: "hidden" }} aria-hidden="true">
      <div className={s.skeletonVideo} />
      <div style={{ padding: "20px 22px 22px" }}>
        <div className={s.skeletonLine} style={{ width: "78%", marginBottom: 10 }} />
        <div className={s.skeletonLine} style={{ width: "52%", marginBottom: 22 }} />
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <div className={s.skeletonBtn} />
          <div className={s.skeletonBtn} style={{ width: 195 }} />
        </div>
      </div>
    </div>
  );
}

// ── VideoPlayer ───────────────────────────────────────────────────────────────
function VideoPlayer({ src, poster }) {
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef(null);

  const handlePlay = () => {
    setPlaying(true);
    setTimeout(() => videoRef.current?.play(), 60);
  };

  return (
    <div style={{ position: "relative", background: "#000", borderRadius: "14px", overflow: "hidden", lineHeight: 0 }}>
      {!playing && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={poster}
            alt="Video thumbnail"
            style={{ width: "100%", maxHeight: 420, objectFit: "cover", display: "block" }}
          />
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(to bottom, rgba(0,0,0,.15) 0%, rgba(0,0,0,.05) 40%, rgba(0,0,0,.45) 100%)",
          }} aria-hidden="true" />
          <button
            type="button"
            onClick={handlePlay}
            aria-label="Play video"
            style={{
              position: "absolute", top: "50%", left: "50%",
              transform: "translate(-50%, -50%)",
              width: 72, height: 72, borderRadius: "50%",
              background: "rgba(255,255,255,.92)",
              border: "none", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 8px 32px rgba(0,0,0,.35)",
              transition: "transform .18s ease, box-shadow .18s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translate(-50%,-50%) scale(1.12)";
              e.currentTarget.style.boxShadow = "0 12px 40px rgba(0,0,0,.45)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translate(-50%,-50%) scale(1)";
              e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,.35)";
            }}
          >
            <i className="fas fa-play" aria-hidden="true" style={{ marginLeft: 4, fontSize: 28, color: "#833ab4" }} />
          </button>
          <div style={{
            position: "absolute", bottom: 10, right: 12,
            background: "rgba(0,0,0,.65)", color: "#fff",
            fontSize: 12, fontWeight: 700,
            padding: "3px 8px", borderRadius: 6, letterSpacing: ".5px",
          }} aria-hidden="true">
            VIDEO
          </div>
        </>
      )}
      {playing && (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          controls
          autoPlay
          style={{ width: "100%", maxHeight: 420, objectFit: "contain", display: "block", background: "#000" }}
        />
      )}
    </div>
  );
}

// ── ResultPanel ───────────────────────────────────────────────────────────────
function ResultPanel({ result }) {
  const { media } = result;
  if (!media) return null;

  const videoSrc = directCdn(media.video_url || media.url);
  const thumbSrc = proxy(media.url);
  const ext      = media.is_video ? "mp4" : "jpg";
  const filename = `instagram-${media.shortcode || "media"}.${ext}`;

  return (
    <article className={s.resultCard} aria-label="Download result">
      <div className={s.resultMedia}>
        {media.is_video ? (
          <VideoPlayer src={videoSrc} poster={thumbSrc} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbSrc}
            alt={media.caption || "Instagram media"}
            style={{ width: "100%", maxHeight: 420, objectFit: "contain" }}
          />
        )}
      </div>
      {media.caption && <p className={s.resultCaption}>{media.caption}</p>}
      <div className={s.resultActions}>
        <DownloadBtn
          url={media.is_video ? (media.video_url || media.url) : media.url}
          filename={filename}
          label={media.is_video ? "Download Video" : "Download Photo"}
        />
        {media.is_video && media.url && (
          <DownloadBtn
            url={media.url}
            filename={`instagram-${media.shortcode || "thumb"}.jpg`}
            label="Download Thumbnail"
          />
        )}
      </div>
    </article>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────
const TABS = ["video", "photo", "reels", "story", "album"];

const STEPS = [
  { n: 1, cls: s.countBlue, circleCls: s.purpleBg, title: "Copy the Instagram URL", desc: "Open Instagram and copy the link of the content you want to download." },
  { n: 2, cls: s.countBlue, circleCls: s.purpleBg, title: "Paste the Link", desc: "Paste the copied Instagram link into the input box above." },
  { n: 3, cls: s.countPink, circleCls: s.pinkBg, title: "Click Download and Save", desc: "Click the download button and save the file to your device instantly." },
];

const FEATURES = [
  { title: "Instagram Video Downloader", desc: "Download Instagram videos in MP4 format in high quality." },
  { title: "Instagram Photo Downloader", desc: "Save Instagram photos in original quality." },
  { title: "Instagram Reels Downloader", desc: "Download Instagram Reels videos quickly and easily." },
  { title: "Instagram Story Downloader", desc: "Download Instagram Stories anonymously." },
  { title: "IGTV Downloader", desc: "Save IGTV videos in high quality MP4 format." },
  { title: "Carousel / Album Downloader", desc: "Download all images from Instagram carousel posts." },
  { title: "Profile Downloader", desc: "Download profile picture and bio information." },
  { title: "Highlights Downloader", desc: "Download and save Instagram Highlights." },
];

const BENEFITS = [
  { title: "Fast Download", desc: "Download content in seconds with our super-fast servers." },
  { title: "Works on All Devices", desc: "Works perfectly on mobile, tablet and desktop." },
  { title: "High Quality Downloads", desc: "Get HD quality videos and photos with original clarity." },
  { title: "No Login Required", desc: "No account or login needed. 100% hassle-free." },
  { title: "Privacy and Security", desc: "We respect your privacy. Your data is safe and secure." },
  { title: "No Watermark", desc: "Download clean content without any watermark or logo." },
];

const CONTENT_TYPES = [
  "Videos", "Photos", "Reels", "Stories", "IGTV", "Carousel Posts", "Profile", "Highlights",
];

const PLATFORMS = ["iPhone", "Android", "Windows", "Mac"];

const TRIPLE_INFO = [
  { title: "Download Without Login", desc: "No login, no signup, no app installation. Just paste the link and download instantly." },
  { title: "Download in High Quality", desc: "We provide the best available quality for all downloads. Enjoy HD videos every time." },
  { title: "Is It Legal to Download Instagram Content?", desc: "This tool is for content you own or have permission to use. Please respect copyright laws." },
];

const FAQ_ITEMS = [
  { q: "What is an Instagram Downloader?", a: "A free online tool to download Instagram videos, photos, reels, stories, IGTV and more in high quality." },
  { q: "Is Instagram Downloader free?", a: "Yes, completely free with no hidden charges." },
  { q: "How do I download Instagram videos?", a: "Copy the video link from Instagram, paste it into the box above and click Download." },
  { q: "Can I download Instagram Reels?", a: "Yes, you can download Instagram Reels in HD quality easily." },
  { q: "Can I download Instagram Stories?", a: "Yes, you can download Instagram Stories anonymously." },
  { q: "Can I download Instagram photos?", a: "Yes, in original quality." },
  { q: "Do I need to log in?", a: "No login or account needed." },
  { q: "Can I download private Instagram content?", a: "No, this tool only works with public Instagram content." },
  { q: "Where are downloaded files saved?", a: "Files go to your device's default Downloads folder." },
  { q: "Does the tool store my links?", a: "No, we do not store any of your links or files. Your privacy is safe." },
];

const HERO_BADGES = ["Fast & Free", "No Login", "High Quality"];

export default function DownloaderTool() {
  const [activeTab, setActiveTab]   = useState("video");
  const [openFaqs, setOpenFaqs]     = useState({ 0: true });
  const [url, setUrl]               = useState("");
  const [loading, setLoading]       = useState(false);
  const [result, setResult]         = useState(null);
  const [error, setError]           = useState(null);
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

  const handleDownload = async () => {
    const trimmed = url.trim();
    if (!trimmed) return;
    if (!trimmed.includes("instagram.com/")) {
      setError("Please enter a valid Instagram URL (e.g. https://www.instagram.com/p/...)");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res  = await fetchMediaByUrl(trimmed);
      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || "Failed to fetch media. Please check the URL and try again.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const faqMid = Math.ceil(FAQ_ITEMS.length / 2);
  const faqColumns = [FAQ_ITEMS.slice(0, faqMid), FAQ_ITEMS.slice(faqMid)];

  return (
    <main className={s.wrap} id="main-content">

      {/* Hero + primary tool */}
      <section className={s.hero} aria-labelledby="downloader-title">
        <div>
          <header>
            <h1 id="downloader-title">Instagram Downloader</h1>
            <p className={s.heroCopy}>
              Download Instagram videos, photos, reels, stories and IGTV quickly, securely and in high quality. No login required.
            </p>
          </header>
          <form
            className={s.searchBox}
            role="search"
            aria-label="Instagram media download"
            onSubmit={(e) => {
              e.preventDefault();
              handleDownload();
            }}
          >
            <div className={s.inputBox}>
              <label htmlFor="instagram-url" className="visually-hidden">Instagram URL</label>
              <i className="fas fa-link" aria-hidden="true" style={{ width: 24, fontSize: 18, color: "#8f67ff", textAlign: "center" }} />
              <input
                id="instagram-url"
                name="instagram-url"
                type="url"
                inputMode="url"
                autoComplete="off"
                placeholder="Paste Instagram URL here (e.g. https://www.instagram.com/p/...)"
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
                ? <span className="spinner-border spinner-border-sm" role="status" aria-label="Loading" />
                : (
                  <>
                    <i className="fas fa-download" aria-hidden="true" style={{ fontSize: 18 }} />
                    <span>Download</span>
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

          <ul className={`${s.heroBadges} ${s.listReset}`} aria-label="Key highlights">
            {HERO_BADGES.map((label) => (
              <li key={label} className={s.badge}>{label}</li>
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
                <span style={{ textTransform: "capitalize" }}>{t}</span>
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
                aria-label={`Preview ${t}`}
                onClick={() => setActiveTab(t)}
              >
                <span className={s.thumbPlaceholder} aria-hidden="true" />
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
          <h2 id="result-heading" className="visually-hidden">Download Result</h2>
          <div style={{ maxWidth: 620, margin: "0 auto" }}>
            {loading ? <ResultSkeleton /> : <ResultPanel result={result} />}
          </div>
        </section>
      )}

      <aside aria-label="Advertisement">
        <AdUnit />
      </aside>

      {/* Introduction */}
      <section className={`${s.section} ${s.introBlock} ${s.textCenter}`} aria-labelledby="intro-heading">
        <h2 id="intro-heading">Download Instagram Videos, Photos, Reels, Stories and IGTV</h2>
        <p>Our tool supports all major Instagram content types. Just paste the link and download in high quality with one click.</p>
      </section>

      {/* How It Works */}
      <section className={s.section} aria-labelledby="how-it-works-heading">
        <h2 id="how-it-works-heading" className={s.textCenter}>How to Download from Instagram?</h2>
        <ol className={`${s.stepsGrid} ${s.listReset}`}>
          {STEPS.map(({ n, cls, circleCls, title, desc }) => (
            <li key={n}>
              <article className={`${s.infoCard} ${s.card}`}>
                <span className={`${s.count} ${cls}`} aria-hidden="true">{n}</span>
                <div className={`${s.iconCircle} ${circleCls}`} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            </li>
          ))}
        </ol>
      </section>

      {/* Key Features */}
      <section className={s.section} aria-labelledby="features-heading">
        <h2 id="features-heading" className={s.textCenter}>Instagram Downloader Features</h2>
        <ul className={`${s.featureGrid} ${s.listReset}`}>
          {FEATURES.map(({ title, desc }) => (
            <li key={title}>
              <article className={`${s.featureCard} ${s.card}`}>
                <div className={s.smallIcon} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            </li>
          ))}
        </ul>
      </section>

      {/* Benefits */}
      <section className={s.section} aria-labelledby="benefits-heading">
        <h2 id="benefits-heading" className={s.textCenter}>Why Use Our Instagram Downloader?</h2>
        <ul className={`${s.benefitGrid} ${s.listReset}`}>
          {BENEFITS.map(({ title, desc }) => (
            <li key={title}>
              <article className={`${s.benefit} ${s.card}`}>
                <div className={s.tinyIcon} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            </li>
          ))}
        </ul>
      </section>

      {/* Supported content types */}
      <section className={s.section} aria-labelledby="content-types-heading">
        <h2 id="content-types-heading" className={s.textCenter}>Supported Instagram Content Types</h2>
        <ul className={`${s.pillRow} ${s.listReset}`}>
          {CONTENT_TYPES.map((label) => (
            <li key={label} className={s.pill}>{label}</li>
          ))}
        </ul>
      </section>

      {/* Device compatibility */}
      <section className={`${s.section} ${s.deviceSection}`} aria-labelledby="devices-heading">
        <figure className={`${s.deviceImage} ${s.card}`} aria-hidden="true">
          <span className={s.devicePlaceholder} />
        </figure>
        <div>
          <h2 id="devices-heading">Instagram Downloader for Mobile, Desktop, iPhone and Android</h2>
          <div className={s.deviceCopy}>
            <p>
              Our tool works seamlessly on all devices and browsers. Whether you&apos;re using an iPhone, Android phone, tablet or computer, you can download Instagram content anytime, anywhere.
            </p>
          </div>
          <ul className={`${s.platformList} ${s.listReset}`} aria-label="Supported platforms">
            {PLATFORMS.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className={s.section} aria-labelledby="why-choose-heading">
        <h2 id="why-choose-heading" className={s.textCenter}>Why Choose Us</h2>
        <ul className={`${s.tripleGrid} ${s.listReset}`}>
          {TRIPLE_INFO.map(({ title, desc }) => (
            <li key={title}>
              <article className={`${s.tripleCard} ${s.card}`}>
                <header className={s.tripleHead}>
                  <span className={s.tripleIconSlot} aria-hidden="true" />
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
        <h2 id="faq-heading" className={s.textCenter}>Frequently Asked Questions</h2>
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
