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
const dlUrl  = (url, filename) =>
  url ? `${PROXY_BASE}?url=${encodeURIComponent(url)}&download=1&filename=${encodeURIComponent(filename)}` : "";

const fetchMediaByUrl = (mediaUrl) =>
  fetch(`${BACKEND_BASE}/fetch?target=${encodeURIComponent(mediaUrl)}&type=url`);

// ── DownloadBtn ───────────────────────────────────────────────────────────────
function DownloadBtn({ url, filename, label = "Download" }) {
  const [busy, setBusy] = useState(false);
  const handle = async () => {
    if (busy || !url) return;
    setBusy(true);
    try {
      const res = await fetch(dlUrl(url, filename));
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
    <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handle} disabled={busy}>
      {busy
        ? <span className="spinner-border spinner-border-sm" role="status" />
        : <i className="fas fa-download" />}
      {label}
    </button>
  );
}

// ── ResultSkeleton — LinkedIn-style ──────────────────────────────────────────
function ResultSkeleton() {
  return (
    <div className={s.resultCard} style={{ padding: 0, overflow: "hidden" }}>

      {/* Video placeholder — 16:9 shimmer block */}
      <div className={s.skeletonVideo} />

      {/* Content area */}
      <div style={{ padding: "20px 22px 22px" }}>

        {/* Caption lines */}
        <div className={s.skeletonLine} style={{ width: "78%", marginBottom: 10 }} />
        <div className={s.skeletonLine} style={{ width: "52%", marginBottom: 22 }} />

        {/* Button placeholders */}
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
    // small delay to let the video element mount
    setTimeout(() => videoRef.current?.play(), 60);
  };

  return (
    <div style={{ position: "relative", background: "#000", borderRadius: "14px", overflow: "hidden", lineHeight: 0 }}>
      {/* ── Thumbnail + play button (before playing) ── */}
      {!playing && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={poster}
            alt="Video thumbnail"
            style={{ width: "100%", maxHeight: 420, objectFit: "cover", display: "block" }}
          />

          {/* Dark scrim */}
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(to bottom, rgba(0,0,0,.15) 0%, rgba(0,0,0,.05) 40%, rgba(0,0,0,.45) 100%)",
          }} />

          {/* Play button */}
          <button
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
            {/* Play SVG — gradient triangle */}
            <svg width="28" height="32" viewBox="0 0 28 32" fill="none" style={{ marginLeft: 4 }}>
              <path d="M3 2.5L25.5 16L3 29.5V2.5Z" fill="url(#playGrad)" />
              <defs>
                <linearGradient id="playGrad" x1="0" y1="0" x2="28" y2="32" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#833ab4" />
                  <stop offset="0.5" stopColor="#fd1d1d" />
                  <stop offset="1" stopColor="#fcb045" />
                </linearGradient>
              </defs>
            </svg>
          </button>

          {/* Duration badge (bottom-right) */}
          <div style={{
            position: "absolute", bottom: 10, right: 12,
            background: "rgba(0,0,0,.65)", color: "#fff",
            fontSize: 12, fontWeight: 700,
            padding: "3px 8px", borderRadius: 6, letterSpacing: ".5px",
          }}>
            VIDEO
          </div>
        </>
      )}

      {/* ── Actual video (after click) ── */}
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
    <div className={s.resultCard}>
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
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────
const TABS = ["video", "photo", "reels", "story", "album"];

const FAQ_LEFT = [
  { q: "What is an Instagram Downloader?", a: "A free online tool to download Instagram videos, photos, reels, stories, IGTV and more in high quality." },
  { q: "Is Instagram Downloader free?",    a: "Yes, completely free with no hidden charges." },
  { q: "How do I download Instagram videos?", a: "Copy the video link from Instagram, paste it into the box above and click Download." },
  { q: "Can I download Instagram Reels?",  a: "Yes, you can download Instagram Reels in HD quality easily." },
  { q: "Can I download Instagram Stories?", a: "Yes, you can download Instagram Stories anonymously." },
];
const FAQ_RIGHT = [
  { q: "Can I download Instagram photos?",      a: "Yes, in original quality." },
  { q: "Do I need to log in?",                  a: "No login or account needed." },
  { q: "Can I download private Instagram content?", a: "No, this tool only works with public Instagram content." },
  { q: "Where are downloaded files saved?",     a: "Files go to your device's default Downloads folder." },
  { q: "Does the tool store my links?",         a: "No, we do not store any of your links or files. Your privacy is safe." },
];

export default function DownloaderTool() {
  const [activeTab, setActiveTab]   = useState("video");
  const [openFaqs, setOpenFaqs]     = useState({ 0: true });
  const [url, setUrl]               = useState("");
  const [loading, setLoading]       = useState(false);
  const [result, setResult]         = useState(null);
  const [error, setError]           = useState(null);
  const resultRef = useRef(null);

  // Scroll to result area as soon as loading starts (shows skeleton immediately)
  useEffect(() => {
    if (!loading || !resultRef.current) return;
    setTimeout(() => {
      const top = resultRef.current.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top, behavior: "smooth" });
    }, 60);
  }, [loading]);

  // Also scroll when result replaces skeleton (ensures full card is visible)
  useEffect(() => {
    if (!result || !resultRef.current) return;
    setTimeout(() => {
      const top = resultRef.current.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top, behavior: "smooth" });
    }, 120);
  }, [result]);

  const toggleFaq = (side, idx) => {
    const key = `${side}-${idx}`;
    setOpenFaqs((prev) => ({ ...prev, [key]: !prev[key] }));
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

  const iconPath = (name) => `/assets/downloader/icons/${name}`;
  const imgPath  = (name) => `/assets/downloader/images/${name}`;

  return (
    <div className={s.wrap}>

      {/* ── Hero ── */}
      <section className={s.hero}>
        <div>
          <h1>Instagram Downloader</h1>
          <p className={s.heroCopy}>
            Download Instagram videos, photos, reels, stories and IGTV quickly, securely and in high quality. No login required.
          </p>
          <div className={s.searchBox}>
            <div className={s.inputBox}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={iconPath("link-purple.svg")} alt="" width={24} height={24} />
              <input
                type="text"
                placeholder="Paste Instagram URL here (e.g. https://www.instagram.com/p/...)"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleDownload()}
                disabled={loading}
              />
            </div>
            <button
              type="button"
              className={s.downloadBtn}
              onClick={handleDownload}
              disabled={loading || !url.trim()}
            >
              {loading
                ? <span className="spinner-border spinner-border-sm" role="status" />
                : (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={iconPath("download-pink.svg")} alt="" width={22} height={22} />
                    <span>Download</span>
                  </>
                )}
            </button>
          </div>

          {/* error — stays in hero for quick feedback */}
          {error && (
            <div className={s.errorBox}>
              <i className="fas fa-exclamation-circle" />
              <span>{error}</span>
            </div>
          )}

          <div className={s.heroBadges}>
            {[
              { icon: "lightning-pink.svg",  label: "Fast & Free"    },
              { icon: "lock-green.svg",       label: "No Login"       },
              { icon: "hd-blue.svg",          label: "High Quality"   },
            ].map(({ icon, label }) => (
              <div key={label} className={s.badge}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={iconPath(icon)} alt="" width={20} height={20} />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={`${s.heroRight} ${s.card}`}>
          <div className={s.previewTabs}>
            {TABS.map((t) => (
              <button
                key={t}
                className={`${s.tab}${activeTab === t ? ` ${s.tabActive}` : ""}`}
                onClick={() => setActiveTab(t)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={iconPath(`${t === "video" ? "video-dark" : t === "photo" ? "photo-green" : t === "reels" ? "reels-purple" : t === "story" ? "story-orange" : "album-violet"}.svg`)} alt={t} width={36} height={36} />
                <span style={{ textTransform: "capitalize" }}>{t}</span>
              </button>
            ))}
          </div>
          <div className={s.thumbStrip}>
            {TABS.map((t) => (
              <button
                key={t}
                className={`${s.thumb}${activeTab === t ? ` ${s.thumbActive}` : ""}`}
                onClick={() => setActiveTab(t)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imgPath(`card-${t === "photo" ? "photo" : t === "reels" ? "reels" : t === "story" ? "story" : t === "album" ? "album" : "video"}.png`)} alt={t} />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Result — skeleton while loading, real card when done ── */}
      {(loading || result) && (
        <div
          ref={resultRef}
          style={{ scrollMarginTop: 90, padding: "32px 0 8px" }}
        >
          <div style={{ maxWidth: 620, margin: "0 auto" }}>
            {loading ? <ResultSkeleton /> : <ResultPanel result={result} />}
          </div>
        </div>
      )}

      {/* ── Mid-page ad ── */}
      <AdUnit />

      {/* ── Intro ── */}
      <section className={`${s.section} ${s.introBlock} ${s.textCenter}`}>
        <h2>Download Instagram Videos, Photos, Reels, Stories and IGTV</h2>
        <p>Our tool supports all major Instagram content types. Just paste the link and download in high quality with one click.</p>
      </section>

      {/* ── Steps ── */}
      <section className={s.section}>
        <h2 className={s.textCenter}>How to Download from Instagram?</h2>
        <div className={s.stepsGrid}>
          {[
            { n: 1, cls: s.countBlue, circleCls: s.purpleBg, icon: "link-purple.svg",           title: "Copy the Instagram URL",     desc: "Open Instagram and copy the link of the content you want to download." },
            { n: 2, cls: s.countBlue, circleCls: s.purpleBg, icon: "paste-clipboard-purple.svg", title: "Paste the Link",             desc: "Paste the copied Instagram link into the input box above." },
            { n: 3, cls: s.countPink, circleCls: s.pinkBg,   icon: "download-pink.svg",          title: "Click Download and Save",    desc: "Click the download button and save the file to your device instantly." },
          ].map(({ n, cls, circleCls, icon, title, desc }) => (
            <article key={n} className={`${s.infoCard} ${s.card}`}>
              <span className={`${s.count} ${cls}`}>{n}</span>
              <div className={`${s.iconCircle} ${circleCls}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={iconPath(icon)} alt={title} width={38} height={38} />
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section className={s.section}>
        <h2 className={s.textCenter}>Instagram Downloader Features</h2>
        <div className={s.featureGrid}>
          {[
            { icon: "feature-video-pink.svg",       title: "Instagram Video Downloader",    desc: "Download Instagram videos in MP4 format in high quality." },
            { icon: "feature-photo-blue.svg",       title: "Instagram Photo Downloader",    desc: "Save Instagram photos in original quality." },
            { icon: "feature-reels-orange.svg",     title: "Instagram Reels Downloader",    desc: "Download Instagram Reels videos quickly and easily." },
            { icon: "feature-story-purple.svg",     title: "Instagram Story Downloader",    desc: "Download Instagram Stories anonymously." },
            { icon: "feature-igtv-orange.svg",      title: "IGTV Downloader",               desc: "Save IGTV videos in high quality MP4 format." },
            { icon: "feature-carousel-green.svg",   title: "Carousel / Album Downloader",   desc: "Download all images from Instagram carousel posts." },
            { icon: "feature-profile-blue.svg",     title: "Profile Downloader",            desc: "Download profile picture and bio information." },
            { icon: "feature-highlights-magenta.svg",title: "Highlights Downloader",        desc: "Download and save Instagram Highlights." },
          ].map(({ icon, title, desc }) => (
            <article key={title} className={`${s.featureCard} ${s.card}`}>
              <div className={s.smallIcon}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={iconPath(icon)} alt={title} />
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ── Benefits ── */}
      <section className={s.section}>
        <h2 className={s.textCenter}>Why Use Our Instagram Downloader?</h2>
        <div className={s.benefitGrid}>
          {[
            { icon: "lightning-pink.svg", title: "Fast Download",          desc: "Download content in seconds with our super-fast servers." },
            { icon: "device-purple.svg",  title: "Works on All Devices",   desc: "Works perfectly on mobile, tablet and desktop." },
            { icon: "hd-blue.svg",        title: "High Quality Downloads", desc: "Get HD quality videos and photos with original clarity." },
            { icon: "lock-green.svg",     title: "No Login Required",      desc: "No account or login needed. 100% hassle-free." },
            { icon: "shield-teal.svg",    title: "Privacy and Security",   desc: "We respect your privacy. Your data is safe and secure." },
            { icon: "no-watermark-red.svg",title: "No Watermark",          desc: "Download clean content without any watermark or logo." },
          ].map(({ icon, title, desc }) => (
            <article key={title} className={`${s.benefit} ${s.card}`}>
              <div className={s.tinyIcon}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={iconPath(icon)} alt={title} />
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ── Supported types ── */}
      <section className={s.section}>
        <h2 className={s.textCenter}>Supported Instagram Content Types</h2>
        <div className={s.pillRow}>
          {[
            { icon: "videos-pill-pink.svg",    label: "Videos"          },
            { icon: "photos-pill-green.svg",   label: "Photos"          },
            { icon: "reels-pill-purple.svg",   label: "Reels"           },
            { icon: "stories-pill-orange.svg", label: "Stories"         },
            { icon: "igtv-pill-orange.svg",    label: "IGTV"            },
            { icon: "carousel-pill-blue.svg",  label: "Carousel Posts"  },
            { icon: "profile-pill-blue.svg",   label: "Profile"         },
            { icon: "highlights-pill-pink.svg",label: "Highlights"      },
          ].map(({ icon, label }) => (
            <div key={label} className={s.pill}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={iconPath(icon)} alt={label} width={24} height={24} />
              {label}
            </div>
          ))}
        </div>
      </section>

      {/* ── Device section ── */}
      <section className={`${s.section} ${s.deviceSection}`}>
        <div className={`${s.deviceImage} ${s.card}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imgPath("devices.png")} alt="Instagram Downloader for mobile and desktop" />
        </div>
        <div>
          <h2>Instagram Downloader for Mobile, Desktop, iPhone and Android</h2>
          <p className={s["deviceCopy p"]}>
            Our tool works seamlessly on all devices and browsers. Whether you&apos;re using an iPhone, Android phone, tablet or computer, you can download Instagram content anytime, anywhere.
          </p>
          <div className={s.platformList}>
            {["iPhone","Android","Windows","Mac"].map((p) => <span key={p}>{p}</span>)}
          </div>
        </div>
      </section>

      {/* ── Triple info ── */}
      <section className={s.section}>
        <div className={s.tripleGrid}>
          {[
            { icon: "lock-info-purple.svg",  title: "Download Without Login",                     desc: "No login, no signup, no app installation. Just paste the link and download instantly." },
            { icon: "hd-info-blue.svg",      title: "Download in High Quality",                   desc: "We provide the best available quality for all downloads. Enjoy HD videos every time." },
            { icon: "shield-info-green.svg", title: "Is It Legal to Download Instagram Content?", desc: "This tool is for content you own or have permission to use. Please respect copyright laws." },
          ].map(({ icon, title, desc }) => (
            <article key={title} className={`${s.tripleCard} ${s.card}`}>
              <div className={s.tripleHead}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={iconPath(icon)} alt={title} width={54} height={54} />
                <h3>{title}</h3>
              </div>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className={s.section}>
        <h2 className={s.textCenter}>Frequently Asked Questions</h2>
        <div className={s.faqGrid}>
          {[FAQ_LEFT, FAQ_RIGHT].map((list, side) => (
            <div key={side} className={s.faqCol}>
              {list.map(({ q, a }, idx) => {
                const open = !!openFaqs[`${side}-${idx}`];
                return (
                  <div key={idx} className={`${s.faqItem}${open ? ` ${s.faqOpen}` : ""}`}>
                    <button className={s.faqQ} onClick={() => toggleFaq(side, idx)}>{q}</button>
                    <div className={s.faqA}><p>{a}</p></div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
