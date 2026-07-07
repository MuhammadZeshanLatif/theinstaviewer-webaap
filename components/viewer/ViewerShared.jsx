
/* eslint-disable @next/next/no-img-element */
"use client";

/**
 * Shared viewer sub-components used by both InstagramViewer and HomeViewerSection.
 * Media URLs prefer direct Instagram CDN when unwrapMediaUrl can resolve them.
 */

import { useState, useRef, useEffect, useCallback } from "react";

// ── helpers ───────────────────────────────────────────────────────────────────

export function formatNumber(n) {
  if (n === null || n === undefined) return "—";
  if (!n && n !== 0) return "—";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toString();
}

function formatProfileStat(value, label, data) {
  const hasPosts = (data?.posts_count || 0) > 0;
  if ((label === "Followers" || label === "Following") && value === 0 && hasPosts) {
    return "—";
  }
  return formatNumber(value);
}

// All scraping and media-proxying is served by the Python scraper backend
// directly (no Next.js API routes — the frontend is a static export).
const BACKEND_BASE = "https://api.theinstaviewer.com/api/v2";
const PROXY_BASE = `${BACKEND_BASE}/proxy`;
const USERNAME_PATTERN = /^[a-zA-Z0-9._]{1,30}$/;
const POSTS_INITIAL = 12;
const POSTS_LOAD_MORE = 12;
const POSTS_BATCH_READY_MS = 12000;
const STORIES_GIVE_UP_MS = 30000;
const THEME_PINK = "#e1306c";

function ThemedPlayButton({ playing, size = "md", onClick, visible = true, interactive = true }) {
  const dim = size === "lg" ? 72 : 44;
  const iconSize = size === "lg" ? 26 : 15;
  if (!visible && playing) return null;

  const btn = (
    <span
      className="position-absolute d-flex align-items-center justify-content-center"
      style={{
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: dim,
        height: dim,
        borderRadius: "50%",
        background: THEME_PINK,
        color: "#fff",
        boxShadow: "0 4px 20px rgba(225, 48, 108, 0.5), 0 2px 10px rgba(0,0,0,0.35)",
        zIndex: 10,
        opacity: visible || !playing ? 1 : 0,
        transition: "opacity 0.2s ease, transform 0.15s ease",
        pointerEvents: interactive && (visible || !playing) ? "auto" : "none",
      }}
      aria-hidden={!interactive}
    >
      <i
        className={`fas fa-${playing ? "pause" : "play"}`}
        style={{ fontSize: iconSize, marginLeft: playing ? 0 : size === "lg" ? 4 : 2 }}
      />
    </span>
  );

  if (!interactive || !onClick) return btn;

  return (
    <button
      type="button"
      className="position-absolute border-0 p-0 bg-transparent"
      style={{
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: dim,
        height: dim,
        borderRadius: "50%",
        zIndex: 11,
        opacity: visible || !playing ? 1 : 0,
        transition: "opacity 0.2s ease",
        pointerEvents: visible || !playing ? "auto" : "none",
      }}
      onClick={(e) => { e.stopPropagation(); onClick(e); }}
      aria-label={playing ? "Pause" : "Play"}
    >
      <span
        className="d-flex align-items-center justify-content-center w-100 h-100"
        style={{
          borderRadius: "50%",
          background: THEME_PINK,
          color: "#fff",
          boxShadow: "0 4px 20px rgba(225, 48, 108, 0.5), 0 2px 10px rgba(0,0,0,0.35)",
        }}
      >
        <i
          className={`fas fa-${playing ? "pause" : "play"}`}
          style={{ fontSize: iconSize, marginLeft: playing ? 0 : size === "lg" ? 4 : 2 }}
        />
      </span>
    </button>
  );
}

export function unwrapMediaUrl(url) {
  if (!url) return "";
  const u = String(url).trim();
  if (/cdninstagram\.com|fbcdn\.net|fbsbx\.com/i.test(u)) return u;
  if (u.includes("img.php")) {
    try {
      const parsed = new URL(u);
      const enc = parsed.searchParams.get("url");
      if (enc) {
        const decoded = decodeURIComponent(enc);
        if (decoded.startsWith("http")) return decoded;
        try {
          const pad = decoded + "=".repeat((4 - (decoded.length % 4)) % 4);
          const inner = atob(pad);
          if (inner.startsWith("http")) return inner;
        } catch {
          /* ignore */
        }
      }
    } catch {
      /* ignore */
    }
  }
  return u;
}

export const proxy = (url) =>
  url ? `${PROXY_BASE}?url=${encodeURIComponent(unwrapMediaUrl(url))}` : "";

/** Proxy stream with Content-Disposition attachment (images + videos). */
export const proxyDownload = (url, filename = "instagram-media.jpg") =>
  url
    ? `${PROXY_BASE}?url=${encodeURIComponent(unwrapMediaUrl(url))}&download=1&filename=${encodeURIComponent(filename)}`
    : "";

export const directCdn = (url) => unwrapMediaUrl(url);

export const dlUrl = (url) => unwrapMediaUrl(url);

const fetchProfileData = (username, type, { quick = false, cursor = null, fresh = false } = {}) => {
  let url = `${BACKEND_BASE}/fetch?target=${encodeURIComponent(username)}&type=${type}`;
  if (quick) url += "&quick=1";
  if (fresh) url += "&fresh=1";
  if (cursor) url += `&cursor=${encodeURIComponent(cursor)}`;
  return fetch(url);
};

function postMediaKey(item) {
  if (!item) return "";
  const sc = String(item.shortcode || "").trim();
  if (sc && sc.length >= 8 && !/^\d+$/.test(sc)) return `sc:${sc}`;
  for (const field of ["video_url", "full_url", "url", "thumbnail"]) {
    const url = item[field] || "";
    const m = url.match(/[?&]ig_cache_key=([^&]+)/i);
    if (m) {
      try {
        const raw = decodeURIComponent(m[1]).split(".")[0];
        const pad = raw + "=".repeat((4 - (raw.length % 4)) % 4);
        const decoded = atob(pad);
        if (/^\d{8,}$/.test(decoded)) return `id:${decoded}`;
      } catch {
        /* ignore */
      }
    }
    const pathM = url.match(/\/(\d{10,})_/);
    if (pathM) return `id:${pathM[1]}`;
    const base = url.split("?")[0];
    if (base && !base.includes("img.php")) return `u:${base}`;
  }
  if (sc && /^\d{8,}$/.test(sc)) return `id:${sc}`;
  return `f:${sc || item.url || ""}`;
}

function mergePosts(existing, incoming) {
  const seen = new Set();
  const out = [];
  for (const item of [...(existing || []), ...(incoming || [])]) {
    const key = postMediaKey(item);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function storyMediaKey(item) {
  if (!item) return "";
  const id = String(item.id || "").trim();
  if (id && !(id.startsWith("s") && /^\d+$/.test(id.slice(1))) && /^\d{8,}$/.test(id)) {
    return `id:${id}`;
  }
  for (const field of ["video_url", "full_url", "url", "thumbnail"]) {
    const url = item[field] || "";
    const m = url.match(/[?&]ig_cache_key=([^&]+)/i);
    if (m) {
      try {
        const raw = decodeURIComponent(m[1]).split(".")[0];
        const pad = raw + "=".repeat((4 - (raw.length % 4)) % 4);
        const decoded = atob(pad);
        if (/^\d{8,}$/.test(decoded)) return `id:${decoded}`;
      } catch {
        /* ignore */
      }
    }
    const pathM = url.match(/\/(\d{10,})_/);
    if (pathM) return `id:${pathM[1]}`;
    const base = url.split("?")[0];
    if (base) return `u:${base}`;
  }
  return `f:${item.date || ""}-${item.url || ""}`;
}

function mergeStories(existing, incoming) {
  const seen = new Set();
  const out = [];
  for (const item of [...(existing || []), ...(incoming || [])]) {
    const key = storyMediaKey(item);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

/** Never show admin/session/scraper internals to visitors. */
export function toUserFacingError(msg, context = "profile") {
  if (!msg) return "Something went wrong. Please try again.";
  const m = String(msg).toLowerCase();
  if (
    m.includes("admin must")
    || m.includes("session id")
    || m.includes("scraper accounts")
    || m.includes("instagram sessions")
    || m.includes("fresh session")
    || m.includes("contabo")
    || m.includes("blocking requests")
  ) {
    const tabMsgs = {
      posts: "Posts could not be loaded right now. Please try again in a few minutes.",
      stories: "Stories could not be loaded right now. Please try again in a few minutes.",
      reels: "Reels could not be loaded right now. Please try again in a few minutes.",
      highlights: "Highlights could not be loaded right now. Please try again in a few minutes.",
      profile: "Unable to load this profile right now. Please try again in a few minutes.",
    };
    return tabMsgs[context] || "Unable to load data right now. Please try again.";
  }
  if (m.includes("no posts")) return "This account has no posts.";
  if (m.includes("does not exist") || m.includes("not found")) {
    return "This user does not exist on Instagram.";
  }
  if (m.includes("private")) return "This account is private.";
  if (m.includes("network error") || m.includes("timed out") || m.includes("timeout")) {
    return "Network error. Please try again.";
  }
  if (m.includes("admin") || m.length > 160) {
    return "Something went wrong. Please try again.";
  }
  return msg;
}

export const mediaUrl = (item, full = false) => {
  if (!item) return "";
  if (item.is_video) return item.video_url || item.url || "";
  if (full) return item.full_url || item.url || "";
  return item.url || "";
};

export const postThumbUrl = (item) => {
  if (!item) return "";
  const thumb = item.url || item.thumbnail || "";
  if (thumb && !thumb.includes(".mp4")) return thumb;
  if (!item.is_video) return item.full_url || item.url || "";
  return item.thumbnail || item.url || "";
};

export const storyThumbUrl = (item) => {
  if (!item) return "";
  const thumb = item.thumbnail || item.url || "";
  if (thumb && !thumb.includes(".mp4")) return thumb;
  if (!item.is_video) return item.full_url || item.url || "";
  return item.thumbnail || "";
};

export const profilePicUrl = (data, full = false) =>
  full
    ? data?.profile_pic_full_url || data?.profile_pic_url || ""
    : data?.profile_pic_url || "";

export const mediaFilename = (item, i) =>
  `instagram-${item.shortcode || i}.${isVideoDownload(item) ? "mp4" : "jpg"}`;

/** All downloadable URLs — images via proxy; videos must use proxy (CDN blocks browser fetch). */
export function mediaDownloadSources(item) {
  if (!item) return [];
  if (item.is_video && item.video_url) {
    return [...new Set([
      item.download_url,
      item.video_url,
      item.full_url,
      item.url,
    ].filter(Boolean))];
  }
  return mediaImageDownloadSources(item);
}

/** Image stories/photos: download via proxy (view unchanged). */
export function mediaImageDownloadSources(item) {
  if (!item || (item.is_video && item.video_url)) return [];
  return [...new Set([
    item.download_url,
    item.full_url,
    item.url,
    item.thumbnail,
    storyThumbUrl(item),
    postThumbUrl(item),
  ].filter(Boolean))];
}

export function isVideoDownload(item) {
  return !!(item?.is_video && item?.video_url);
}

function postsApiCursor(data) {
  const c = data?.next_cursor ?? data?.nextCursor ?? null;
  return c && String(c).trim() ? String(c).trim() : null;
}

function computePostsHasMore(shownLen, poolLen, cursor, hasMoreApi, postsCount) {
  if (shownLen < poolLen) return true;
  if (cursor) return true;
  if (hasMoreApi === true) return true;
  if (postsCount > 0 && shownLen < postsCount) return true;
  return false;
}

function postsHasMoreFromApi(data) {
  return data?.has_more === true || !!postsApiCursor(data);
}

function postsSyntheticCursor(poolLen, postsCount) {
  if (postsCount > 0 && poolLen < postsCount) return `offset:${poolLen}`;
  return null;
}

function postsLoadMoreNotice(shown, postsCount) {
  if (postsCount > shown) {
    return (
      `We loaded ${shown} posts from our sources. `
      + "This profile has more on Instagram, but we can't fetch additional posts right now. "
      + "Please try again later."
    );
  }
  return (
    "We checked multiple sources but couldn't load more posts right now. "
    + "Please try again later."
  );
}

function postsFetchExhausted(data) {
  return data?.sources_exhausted === true
    || (data?.has_more === false && !(data?.posts || []).length);
}

const downloadBtnClass = (small) =>
  small
    ? "btn d-inline-flex align-items-center justify-content-center p-0 border-0"
    : "btn btn-sm btn-primary d-flex align-items-center gap-1";

const downloadBtnStyle = (small) =>
  small
    ? {
        width: 30,
        height: 30,
        borderRadius: "50%",
        background: "rgba(0,0,0,.6)",
        color: "#fff",
        flexShrink: 0,
        textDecoration: "none",
      }
    : { textDecoration: "none" };

// ── Skeleton ──────────────────────────────────────────────────────────────────

export const shimmerStyle = {
  background: "linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%)",
  backgroundSize: "200% 100%",
  animation: "iv-shimmer 1.4s infinite",
  borderRadius: "8px",
};

export const ShimmerCSS = () => (
  <style>{`@keyframes iv-shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
);

export function MediaSkeleton({ count = 8 }) {
  return (
    <div className="row g-2">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="col-6 col-sm-4 col-md-3">
          <div style={{ ...shimmerStyle, aspectRatio: "1/1" }} />
        </div>
      ))}
    </div>
  );
}

export function StorySkeleton({ count = 4 }) {
  return (
    <div className="row g-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="col-6 col-sm-4 col-md-3">
          <div style={{ ...shimmerStyle, aspectRatio: "9/16" }} />
        </div>
      ))}
    </div>
  );
}

export function ProfileSkeleton() {
  const sh = (w, h, extra = {}) => ({
    ...shimmerStyle,
    width: w,
    height: h,
    borderRadius: 8,
    display: "block",
    ...extra,
  });

  return (
    <div className="card border-0 shadow-sm mb-4">
      <div className="card-body p-4">

        {/* Top row: avatar + info */}
        <div className="d-flex align-items-start gap-4 flex-wrap mb-3">

          {/* Profile picture circle */}
          <div style={{
            ...shimmerStyle,
            width: 88, height: 88,
            borderRadius: "50%",
            flexShrink: 0,
            border: "3px solid #f0f0f0",
          }} />

          {/* Name / username / bio lines */}
          <div className="flex-grow-1">
            {/* Name */}
            <div style={sh("55%", 20, { marginBottom: 10 })} />
            {/* @username */}
            <div style={sh("30%", 14, { marginBottom: 12 })} />
            {/* Bio line 1 */}
            <div style={sh("90%", 12, { marginBottom: 7 })} />
            {/* Bio line 2 */}
            <div style={sh("70%", 12, { marginBottom: 0 })} />
          </div>

          {/* Open button placeholder */}
          <div style={sh(80, 32, { borderRadius: 20, flexShrink: 0 })} />
        </div>

        {/* Stats row: Posts | Followers | Following */}
        <div className="d-flex gap-4 mt-3 flex-wrap">
          {["Posts", "Followers", "Following"].map((label) => (
            <div key={label} className="text-center" style={{ minWidth: 64 }}>
              {/* Number */}
              <div style={sh("100%", 20, { borderRadius: 6, marginBottom: 6 })} />
              {/* Label */}
              <span style={{ fontSize: "12px", color: "#aaa", fontWeight: 500 }}>{label}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

// ── DownloadBtn ───────────────────────────────────────────────────────────────

export function DownloadBtn({ url, filename, small = false, proxySources = null }) {
  const [busy, setBusy] = useState(false);

  const imageSources = proxySources?.length
    ? [...new Set(proxySources.filter(Boolean))]
    : [];

  if (imageSources.length) {
    const href = proxyDownload(imageSources[0], filename);
    if (!href) return null;
    return (
      <a
        href={href}
        download={filename}
        className={downloadBtnClass(small)}
        style={downloadBtnStyle(small)}
        title="Download"
        rel="noopener"
        onClick={(e) => e.stopPropagation()}
      >
        <i className="fas fa-download" style={{ fontSize: "13px" }} aria-hidden="true" />
        {!small && <span>Download</span>}
      </a>
    );
  }

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    const rawSources = [url].filter(Boolean);
    if (!rawSources.length) return;
    setBusy(true);
    try {
      let blob = null;
      for (const raw of rawSources) {
        const fetchTarget = proxyDownload(raw, filename);
        if (!fetchTarget) continue;
        try {
          const res = await fetch(fetchTarget);
          const candidate = res.ok ? await res.blob() : null;
          if (candidate && candidate.size > 0) {
            blob = candidate;
            break;
          }
        } catch {
          /* try next source */
        }
      }
      if (!blob) throw new Error();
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
    <button
      type="button"
      className={downloadBtnClass(small)}
      onClick={handleClick}
      disabled={busy}
      title="Download"
      style={small ? { fontSize: "11px", padding: "2px 8px" } : undefined}
    >
      {busy
        ? <span className="spinner-border spinner-border-sm" role="status" />
        : <i className="fas fa-download" style={{ fontSize: "13px" }} aria-hidden="true" />}
      {!small && <span>Download</span>}
    </button>
  );
}

// ── Lightbox ──────────────────────────────────────────────────────────────────

function LightboxMedia({ item }) {
  const thumb = postThumbUrl(item) || storyThumbUrl(item) || item.thumbnail || "";
  const thumbSrc = thumb ? proxy(thumb) : "";
  const fullImageSrc = proxy(mediaUrl(item, true) || item.full_url || item.url || thumb);
  // Third-party viewer wrappers (like ISV img.php) must go through our backend proxy.
  const videoSrc = proxy(item.video_url || mediaUrl(item));
  const videoRef = useRef(null);

  const [fullImageReady, setFullImageReady] = useState(false);
  useEffect(() => {
    if (!item.is_video || !videoSrc) return undefined;
    const v = videoRef.current;
    if (!v) return undefined;

    v.muted = false;
    v.volume = 1;

    const start = () => {
      const attempt = v.play();
      if (attempt?.catch) {
        attempt.catch(() => {
          // Autoplay with sound was blocked — retry muted so it still plays.
          v.muted = true;
          v.play().catch(() => {});
        });
      }
    };

    if (v.readyState >= 2) start();
    else {
      v.addEventListener("loadeddata", start, { once: true });
      v.addEventListener("canplay", start, { once: true });
    }

    return () => {
      v.pause();
      v.currentTime = 0;
      v.removeEventListener("loadeddata", start);
      v.removeEventListener("canplay", start);
    };
  }, [item, videoSrc]);

  useEffect(() => {
    setFullImageReady(false);
  }, [item, fullImageSrc]);

  useEffect(() => {
    if (!item.is_video && thumbSrc && fullImageSrc === thumbSrc) {
      setFullImageReady(true);
    }
  }, [item.is_video, thumbSrc, fullImageSrc]);

  if (item.is_video) {
    // Opened video uses the browser's native controls only — no custom play/pause
    // overlay (it duplicated the native button). The play indicator stays on the
    // post/reel thumbnails (PostCard) where it signals "this is a video".
    return (
      <div className="position-relative d-inline-block">
        <video
          ref={videoRef}
          key={videoSrc}
          src={videoSrc}
          poster={thumbSrc || undefined}
          controls
          autoPlay
          playsInline
          preload="auto"
          style={{
            maxWidth: "90vw",
            maxHeight: "80vh",
            borderRadius: "8px",
            objectFit: "contain",
            display: "block",
            background: "#000",
          }}
        />
      </div>
    );
  }

  return (
    <div
      className="position-relative d-inline-block"
      style={{ maxWidth: "90vw", maxHeight: "80vh", minWidth: thumbSrc ? 120 : undefined, minHeight: thumbSrc ? 120 : undefined }}
    >
      {thumbSrc && (
        <img
          src={thumbSrc}
          alt={item.caption?.slice(0, 60) || ""}
          style={{
            display: "block",
            maxWidth: "90vw",
            maxHeight: "80vh",
            borderRadius: "8px",
            objectFit: "contain",
            opacity: fullImageReady ? 0 : 1,
            transition: "opacity 0.3s ease",
          }}
        />
      )}
      <img
        src={fullImageSrc}
        alt={item.caption || ""}
        className={thumbSrc ? "position-absolute top-0 start-0 w-100 h-100" : ""}
        style={{
          maxWidth: "90vw",
          maxHeight: "80vh",
          borderRadius: "8px",
          objectFit: "contain",
          display: "block",
          zIndex: fullImageReady ? 2 : 1,
          opacity: fullImageReady ? 1 : 0,
          transition: "opacity 0.3s ease",
        }}
        onLoad={() => setFullImageReady(true)}
        onError={() => setFullImageReady(true)}
      />
      {!fullImageReady && (
        <div
          className="position-absolute top-50 start-50 translate-middle"
          style={{ zIndex: 3, pointerEvents: "none" }}
        >
          <span className="spinner-border text-light" role="status" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

export function Lightbox({ items, startIndex, onClose }) {
  const [idx, setIdx] = useState(startIndex);
  const item = items[idx];

  useEffect(() => {
    setIdx(startIndex);
  }, [startIndex]);

  if (!item) return null;

  const prev = () => setIdx((i) => (i - 1 + items.length) % items.length);
  const next = () => setIdx((i) => (i + 1) % items.length);

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{ background: "rgba(0,0,0,.93)", zIndex: 9999 }}
      onClick={onClose}
    >
      <style>{`
        .lb-ctrl {
          position: absolute;
          z-index: 20;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
          border: 1px solid rgba(255,255,255,.35);
          border-radius: 50%;
          color: #fff;
          background: rgba(0,0,0,.28);
          -webkit-backdrop-filter: blur(8px);
          backdrop-filter: blur(8px);
          box-shadow: 0 2px 10px rgba(0,0,0,.35);
          line-height: 1;
          cursor: pointer;
          opacity: .82;
          transition: opacity .18s ease, background-color .18s ease,
                      transform .18s ease, box-shadow .18s ease;
        }
        .lb-ctrl:hover, .lb-ctrl:focus-visible {
          opacity: 1;
          background: rgba(0,0,0,.55);
          transform: translateY(var(--lb-ty, 0)) scale(1.08);
          box-shadow: 0 4px 16px rgba(0,0,0,.45);
          outline: none;
        }
        .lb-ctrl:active { transform: translateY(var(--lb-ty, 0)) scale(.96); }
        .lb-close { top: 10px; right: 10px; width: 34px; height: 34px; font-size: 19px; }
        .lb-nav   { top: 50%; --lb-ty: -50%; transform: translateY(-50%);
                    width: 42px; height: 42px; font-size: 26px; padding-bottom: 3px; }
        .lb-prev  { left: 10px; }
        .lb-next  { right: 10px; }
        .lb-stage {
          min-width: min(280px, 82vw);
          min-height: min(340px, 60vh);
          border-radius: 8px;
          background: rgba(255,255,255,.04);
        }
      `}</style>

      <div
        className="position-relative d-flex flex-column align-items-center"
        style={{ maxWidth: "90vw", maxHeight: "90vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          aria-label="Close"
          className="lb-ctrl lb-close"
          onClick={(e) => { e.stopPropagation(); onClose(); }}
        >×</button>

        <div className="lb-stage position-relative d-flex align-items-center justify-content-center">
          {items.length > 1 && (
            <button
              aria-label="Previous"
              className="lb-ctrl lb-nav lb-prev"
              onClick={(e) => { e.stopPropagation(); prev(); }}
            >‹</button>
          )}

          <LightboxMedia key={`${idx}-${postMediaKey(item)}`} item={item} />

          {items.length > 1 && (
            <button
              aria-label="Next"
              className="lb-ctrl lb-nav lb-next"
              onClick={(e) => { e.stopPropagation(); next(); }}
            >›</button>
          )}
        </div>

        <div className="d-flex align-items-center justify-content-between gap-3 mt-2 w-100 px-1">
          <span style={{ fontSize: "13px", color: "#fff", opacity: 0.75 }}>
            {idx + 1} / {items.length}
            {item.caption ? ` — ${item.caption.slice(0, 80)}` : ""}
          </span>
          <DownloadBtn
            proxySources={mediaDownloadSources(item)}
            url={mediaUrl(item, true) || mediaUrl(item)}
            filename={mediaFilename(item, idx)}
          />
        </div>
      </div>
    </div>
  );
}

// ── ProfileCard ───────────────────────────────────────────────────────────────

export function ProfileCard({ data, enriching = false }) {
  const fullPic = profilePicUrl(data, true);
  const picFilename = `${data.username || "instagram"}-profile.jpg`;
  const hasAvatar = Boolean(data.profile_pic_url);

  return (
    <div className="card border-0 shadow-sm mb-4">
      <div className="card-body p-4">
        <div className="d-flex align-items-start gap-4 flex-wrap">
          <div className="position-relative flex-shrink-0" style={{ width: 88, height: 88 }}>
            {hasAvatar ? (
              <img
                src={proxy(data.profile_pic_url)}
                alt={data.username}
                className="rounded-circle"
                width={88} height={88}
                style={{ objectFit: "cover", border: "3px solid #e1306c", display: "block" }}
              />
            ) : (
              <div
                className="rounded-circle d-flex align-items-center justify-content-center"
                style={{
                  width: 88, height: 88,
                  border: "3px solid #e1306c",
                  background: "linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%)",
                }}
              >
                <i className="fas fa-user fa-2x text-secondary opacity-50" />
              </div>
            )}
            {fullPic && (
              <div
                className="position-absolute"
                style={{ right: -2, bottom: -2, zIndex: 2 }}
                title="Download full profile picture"
              >
                <DownloadBtn url={fullPic} filename={picFilename} small />
              </div>
            )}
          </div>
          <div className="flex-grow-1">
            <div className="d-flex align-items-center flex-wrap gap-2 mb-1">
              <h5 className="mb-0 fw-bold">{data.full_name || data.username}</h5>
              {data.anonymous_view && !enriching && (
                <span className="text-muted" style={{ fontSize: "0.92rem", fontWeight: 400 }}>
                  (Anonymous profile view)
                </span>
              )}
              {data.anonymous_view && enriching && (
                <span className="text-muted" style={{ fontSize: "0.92rem", fontWeight: 400 }}>
                  (Loading profile…)
                </span>
              )}
              {data.is_verified && (
                <span className="badge rounded-pill" style={{ background: "#0095f6" }}>✓ Verified</span>
              )}
              {data.is_private && (
                <span className="badge rounded-pill bg-secondary">🔒 Private</span>
              )}
            </div>
            <p className="text-muted mb-2 small">@{data.username}</p>
            {data.anonymous_view && !enriching && (
              <p className="mb-2 small text-muted" style={{ fontSize: "13px" }}>
                Public profile data is not available from our sources right now. Stories and posts may still load below.
              </p>
            )}
            {data.biography && (
              <p className="mb-2" style={{ fontSize: "14px", whiteSpace: "pre-wrap" }}>{data.biography}</p>
            )}
            {data.external_url && (
              <a href={data.external_url} target="_blank" rel="noopener noreferrer"
                className="small text-decoration-none" style={{ color: "#0095f6" }}>
                🔗 {data.external_url}
              </a>
            )}
            <div className="d-flex gap-4 mt-3 flex-wrap">
              {[
                { label: "Posts",     value: data.posts_count },
                { label: "Followers", value: data.followers   },
                { label: "Following", value: data.following   },
              ].map(({ label, value }) => (
                <div key={label} className="text-center">
                  <div className="fw-bold fs-6">{formatProfileStat(value, label, data)}</div>
                  <div className="text-muted" style={{ fontSize: "12px" }}>{label}</div>
                </div>
              ))}
            </div>
            {enriching && (
              <p className="text-muted mb-0 mt-2 small d-flex align-items-center gap-2">
                <span className="spinner-border spinner-border-sm" style={{ width: "0.85rem", height: "0.85rem" }} />
                Loading more details…
              </p>
            )}
          </div>
          <a href={`https://www.instagram.com/${data.username}/`}
            target="_blank" rel="noopener noreferrer"
            className="btn btn-sm btn-outline-secondary ms-auto flex-shrink-0">
            <i className="fab fa-instagram me-1" />Open
          </a>
        </div>
      </div>
    </div>
  );
}

// ── PostCard ──────────────────────────────────────────────────────────────────

function PostCard({ item, index, onView, onReady }) {
  const [thumbReady, setThumbReady] = useState(false);
  const [mediaReady, setMediaReady] = useState(false);
  const thumb = postThumbUrl(item);
  const showLoader = item.is_video ? !thumbReady && !mediaReady : !thumbReady;
  const notifyReady = () => onReady?.(index);
  const videoSrc = proxy(item.video_url || mediaUrl(item));

  return (
    <div className="position-relative" style={{ aspectRatio: "1/1" }}>
      <div
        role="button"
        tabIndex={0}
        className="border-0 p-0 d-block w-100 h-100 position-relative"
        style={{ borderRadius: "8px", overflow: "hidden", background: "#111", cursor: "pointer" }}
        onClick={onView}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onView();
          }
        }}
      >
        {thumb && (
          <img
            src={proxy(thumb)}
            alt={item.caption?.slice(0, 60) || ""}
            loading={index < POSTS_INITIAL ? "eager" : "lazy"}
            className="position-absolute top-0 start-0 w-100 h-100"
            style={{ objectFit: "cover", zIndex: 1 }}
            onLoad={() => { setThumbReady(true); notifyReady(); }}
            onError={() => { setThumbReady(true); notifyReady(); }}
          />
        )}
        {item.is_video && videoSrc && (
          <video
            src={videoSrc}
            poster={thumb ? proxy(thumb) : undefined}
            className="position-absolute top-0 start-0 w-100 h-100"
            style={{
              objectFit: "cover",
              zIndex: 2,
              opacity: mediaReady ? 1 : 0,
              transition: "opacity 0.15s ease",
            }}
            muted
            loop
            playsInline
            preload="auto"
            onLoadedData={() => { setMediaReady(true); notifyReady(); }}
            onCanPlay={() => { setMediaReady(true); notifyReady(); }}
            onError={() => { setMediaReady(true); notifyReady(); }}
            onMouseEnter={(e) => { e.target.play().catch(() => {}); }}
            onMouseLeave={(e) => { e.target.pause(); e.target.currentTime = 0; }}
          />
        )}
        {!thumb && !item.is_video && item.url && (
          <img
            src={proxy(item.url)}
            alt=""
            loading={index < POSTS_INITIAL ? "eager" : "lazy"}
            className="position-absolute top-0 start-0 w-100 h-100"
            style={{ objectFit: "cover", zIndex: 1 }}
            onLoad={() => { setThumbReady(true); notifyReady(); }}
            onError={() => { setThumbReady(true); notifyReady(); }}
          />
        )}
        {showLoader && (
          <div
            className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
            style={{ zIndex: 3, background: thumb ? "rgba(0,0,0,0.35)" : "rgba(0,0,0,0.55)" }}
          >
            <span className="spinner-border text-light" role="status" aria-hidden="true" />
          </div>
        )}
        {item.is_video && !showLoader && (
          <ThemedPlayButton playing={false} visible interactive={false} />
        )}
        <div
          className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-end p-1"
          style={{
            background: "linear-gradient(transparent 55%,rgba(0,0,0,.65))",
            opacity: 0,
            transition: "opacity .2s",
            borderRadius: "8px",
            zIndex: 5,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.opacity = "1"; }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = "0"; }}
        >
          <div className="d-flex align-items-center justify-content-between">
            <span className="text-white" style={{ fontSize: "11px" }}>
              {item.likes > 0 && `❤ ${formatNumber(item.likes)}`}
            </span>
            <DownloadBtn
              proxySources={mediaDownloadSources(item)}
              url={mediaUrl(item, true) || mediaUrl(item) || item.full_url || item.url}
              filename={mediaFilename(item, index)}
              small
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ── MediaGrid ─────────────────────────────────────────────────────────────────

export function MediaGrid({
  items,
  onLoadMore,
  loadingMore = false,
  hasMore = false,
  canLoadMore = true,
  onItemReady,
  streaming = false,
  loadingSlots = 0,
  loadMoreNotice = null,
}) {
  const [lightbox, setLightbox] = useState(null);
  const showButton = (hasMore || loadingMore) && onLoadMore;
  const slotCount = loadingMore ? (loadingSlots || POSTS_LOAD_MORE) : 0;

  if (!items.length && !loadingMore) return (
    <div className="text-center py-4">
      <i className="far fa-image fa-2x d-block mb-2 text-muted opacity-50" />
      <p className="text-muted mb-0">No posts available for this account.</p>
    </div>
  );

  return (
    <>
      <div className="row g-2">
        {items.map((item, i) => (
          <div key={postMediaKey(item) || item.shortcode || i} className="col-6 col-sm-4 col-md-3">
            <PostCard item={item} index={i} onView={() => setLightbox(i)} onReady={onItemReady} />
          </div>
        ))}
      </div>
      {slotCount > 0 && (
        <div className="mt-2">
          <MediaSkeleton count={slotCount} />
        </div>
      )}
      {streaming && (
        <p className="text-muted small text-center mt-2 mb-0">
          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
          Checking other sources for more posts…
        </p>
      )}
      {loadMoreNotice && !loadingMore && (
        <div
          className="alert alert-light border text-center mt-3 mb-2 mx-auto"
          role="status"
          style={{ maxWidth: "520px", fontSize: "0.9rem" }}
        >
          <i className="fas fa-info-circle text-secondary me-2" aria-hidden="true" />
          <span className="text-secondary">{loadMoreNotice}</span>
        </div>
      )}
      {showButton && (
        <div className="text-center mt-4 mb-2" style={{ position: "relative", zIndex: 5 }}>
          <button
            type="button"
            className="btn px-4"
            style={{
              border: "2px solid #e1306c",
              color: (canLoadMore && !loadingMore) ? "#e1306c" : "#ccc",
              backgroundColor: "transparent",
              opacity: (canLoadMore && !loadingMore) ? 1 : 0.55,
            }}
            onMouseEnter={(e) => {
              if (!canLoadMore || loadingMore) return;
              e.currentTarget.style.backgroundColor = "#e1306c";
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.color = (canLoadMore && !loadingMore) ? "#e1306c" : "#ccc";
            }}
            onClick={onLoadMore}
            disabled={loadingMore || !canLoadMore}
            title={!canLoadMore && !loadingMore ? "Waiting for posts to finish loading…" : undefined}
          >
            {loadingMore ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                Loading…
              </>
            ) : (
              <>
                <i className="fas fa-chevron-down me-2" />
                See more
              </>
            )}
          </button>
        </div>
      )}
      {lightbox !== null && (
        <Lightbox items={items} startIndex={lightbox} onClose={() => setLightbox(null)} />
      )}
    </>
  );
}

// ── StoryCard ─────────────────────────────────────────────────────────────────

function StoryCard({ item, index, onView }) {
  const [thumbReady, setThumbReady] = useState(false);
  const [mediaReady, setMediaReady] = useState(false);
  const thumb = storyThumbUrl(item);
  const showLoader = !item.is_video ? !thumbReady : !mediaReady;

  return (
    <>
      <div className="position-relative rounded-3 overflow-hidden"
        style={{ aspectRatio: "9/16", background: "#111" }}>
      {thumb && (
        <img
          src={proxy(thumb)}
          alt=""
          loading="lazy"
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{ objectFit: "cover", zIndex: 1 }}
          onLoad={() => setThumbReady(true)}
          onError={() => setThumbReady(true)}
        />
      )}
      {item.is_video ? (
        <video
          src={proxy(item.video_url || mediaUrl(item))}
          poster={thumb ? proxy(thumb) : undefined}
          className="position-absolute top-0 start-0 w-100 h-100"
          style={{
            objectFit: "cover",
            zIndex: 2,
            opacity: mediaReady ? 1 : 0,
            transition: "opacity 0.25s ease",
          }}
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedData={() => setMediaReady(true)}
          onCanPlay={() => setMediaReady(true)}
          onError={() => setMediaReady(true)}
          onMouseEnter={(e) => { if (mediaReady) e.target.play(); }}
          onMouseLeave={(e) => { e.target.pause(); e.target.currentTime = 0; }}
        />
      ) : (
        !thumb && item.url && (
          <img
            src={proxy(item.url)}
            alt=""
            loading={index < POSTS_INITIAL ? "eager" : "lazy"}
            className="position-absolute top-0 start-0 w-100 h-100"
            style={{ objectFit: "cover", zIndex: 1 }}
            onLoad={() => { setThumbReady(true); notifyReady(); }}
            onError={() => { setThumbReady(true); notifyReady(); }}
          />
        )
      )}
      {showLoader && (
        <div
          className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{ zIndex: 3, background: thumb ? "rgba(0,0,0,0.35)" : "rgba(0,0,0,0.55)" }}
        >
          <span className="spinner-border text-light" role="status" aria-hidden="true" />
        </div>
      )}
      <div
        className="position-absolute bottom-0 start-0 end-0 p-2 d-flex gap-2 align-items-center"
        style={{ background: "linear-gradient(transparent,rgba(0,0,0,.7))", zIndex: 4 }}
      >
        <button
          type="button"
          className="btn btn-sm btn-light flex-grow-1 d-flex align-items-center justify-content-center"
          style={{ fontSize: "12px", padding: "5px 8px", lineHeight: 1 }}
          onClick={onView}
        >
          <i className="fas fa-expand me-1" />View
        </button>
        <DownloadBtn
          proxySources={mediaDownloadSources(item)}
          url={item.download_url || mediaUrl(item, true) || mediaUrl(item) || item.url}
          filename={`story-${index + 1}.${item.is_video ? "mp4" : "jpg"}`}
          small
        />
      </div>
      {item.is_video && (
        <span
          className="position-absolute top-0 end-0 m-1 badge bg-dark"
          style={{ fontSize: "10px", zIndex: 4 }}
        >
          <i className="fas fa-video me-1" />Video
        </span>
      )}
      </div>
      {item.time_ago && (
        <div className="d-flex justify-content-between align-items-center mt-1 px-1">
          <small className="text-muted">{item.time_ago}</small>
        </div>
      )}
    </>
  );
}

// ── StoriesGrid ───────────────────────────────────────────────────────────────

export function StoriesGrid({ items, cached = false, onLoadMore, loadingMore = false, hasMore = false, streaming = false }) {
  const [lightbox, setLightbox] = useState(null);

  if (!items.length) return (
    <div className="text-center py-4">
      <i className="far fa-clock fa-2x d-block mb-2 text-muted opacity-50" />
      <p className="text-muted mb-1">No active stories in the last 24 hours.</p>
      <p className="text-muted small mb-0">Instagram stories disappear after 24 hours.</p>
    </div>
  );

  return (
    <>
      {cached && (
        <p className="text-muted small mb-3">
          <i className="far fa-clock me-1" />
          Cached stories — may be slightly older than 24 hours.
        </p>
      )}
      <div className="row g-3">
        {items.map((item, i) => (
          <div key={item.id || `${item.url || item.video_url || "story"}-${i}`} className="col-6 col-sm-4 col-md-3">
            <StoryCard item={item} index={i} onView={() => setLightbox(i)} />
          </div>
        ))}
      </div>
      {streaming && (
        <p className="text-muted small text-center mt-2 mb-0">
          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
          Loading from more sources…
        </p>
      )}
      {hasMore && onLoadMore && (
        <div className="text-center mt-4 mb-2" style={{ position: "relative", zIndex: 5 }}>
          <button
            type="button"
            className="btn px-4"
            style={{
              border: "2px solid #e1306c",
              color: "#e1306c",
              backgroundColor: "transparent",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#e1306c";
              e.currentTarget.style.color = "#fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
              e.currentTarget.style.color = "#e1306c";
            }}
            onClick={onLoadMore}
            disabled={loadingMore}
          >
            {loadingMore ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                Loading…
              </>
            ) : (
              <>
                <i className="fas fa-chevron-down me-2" />
                See more
              </>
            )}
          </button>
        </div>
      )}
      {lightbox !== null && (
        <Lightbox items={items} startIndex={lightbox} onClose={() => setLightbox(null)} />
      )}
    </>
  );
}

// ── HighlightsGrid ────────────────────────────────────────────────────────────

export function HighlightsGrid({ items }) {
  const [expanded, setExpanded] = useState(null);
  const [lightbox,  setLightbox]  = useState(null);

  if (!items.length) return <p className="text-muted small py-3">No highlights found.</p>;

  const expandedItems = expanded !== null ? items[expanded]?.items || [] : [];

  return (
    <>
      <div className="d-flex gap-3 flex-wrap mb-4">
        {items.map((hl, i) => (
          <button key={i} className="btn btn-link text-decoration-none text-center p-0"
            style={{ width: "72px" }}
            onClick={() => { setExpanded(expanded === i ? null : i); setLightbox(null); }}>
            <img src={proxy(hl.cover_url)} alt={hl.title} className="rounded-circle" width={56} height={56}
              style={{ objectFit: "cover", border: `3px solid ${expanded === i ? "#e1306c" : "#ddd"}` }} />
            <div className="text-dark mt-1"
              style={{ fontSize: "11px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {hl.title}
            </div>
            <div className="text-muted" style={{ fontSize: "10px" }}>{hl.items?.length} items</div>
          </button>
        ))}
      </div>
      {expanded !== null && expandedItems.length > 0 && (
        <>
          <h6 className="mb-3 fw-semibold">{items[expanded].title}</h6>
          <div className="row g-3">
            {expandedItems.map((item, j) => (
              <div key={j} className="col-6 col-sm-4 col-md-3">
                <div className="position-relative rounded-3 overflow-hidden"
                  style={{ aspectRatio: "9/16", background: "#111" }}>
                  {item.is_video ? (
                    <video src={proxy(item.video_url || item.url)}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      muted playsInline preload="metadata" />
                  ) : (
                    <img src={proxy(item.url)} alt="" loading="lazy"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  )}
                  <div className="position-absolute bottom-0 start-0 end-0 p-2 d-flex gap-2"
                    style={{ background: "linear-gradient(transparent,rgba(0,0,0,.7))" }}>
                    <button className="btn btn-sm btn-light flex-grow-1" style={{ fontSize: "11px" }}
                      onClick={() => setLightbox(j)}>
                      <i className="fas fa-expand me-1" />View
                    </button>
                    <DownloadBtn
                      proxySources={mediaDownloadSources(item)}
                      url={item.video_url || item.url || item.full_url}
                      filename={`hl-${items[expanded].title}-${j + 1}.${item.is_video ? "mp4" : "jpg"}`}
                      small
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          {lightbox !== null && (
            <Lightbox items={expandedItems} startIndex={lightbox} onClose={() => setLightbox(null)} />
          )}
        </>
      )}
    </>
  );
}

// ── TabNav — shared tab bar ───────────────────────────────────────────────────

export function TabNav({ tabData, activeTab, onTabClick, labels = null }) {
  return (
    <ul className="nav nav-tabs mb-4" style={{ borderBottom: "2px solid #dee2e6" }}>
      {TABS.map((tab) => {
        const tStatus = tabData[tab.key].status;
        return (
          <li key={tab.key} className="nav-item">
            <button
              className={`nav-link d-flex align-items-center gap-2${activeTab === tab.key ? " active fw-semibold" : ""}`}
              onClick={() => onTabClick(tab.key)}
              style={activeTab === tab.key ? { borderBottom: "2px solid #e1306c", color: "#e1306c" } : {}}
            >
              <i className={tab.icon} style={{ fontSize: "13px" }} />
              <span>{labels?.[tab.key] || tab.label}</span>

              {tStatus === "loading" && (
                <span className="spinner-border spinner-border-sm ms-1" style={{ width: "12px", height: "12px" }} />
              )}
              {tStatus === "done" && tabData[tab.key].data?.length > 0 && (
                <span className="badge rounded-pill bg-secondary ms-1" style={{ fontSize: "10px" }}>
                  {tabData[tab.key].data.length}
                </span>
              )}
              {tStatus === "private" && (
                <i className="fas fa-lock ms-1 text-muted" style={{ fontSize: "10px" }} />
              )}
              {tStatus === "error" && (
                <i className="fas fa-exclamation-triangle ms-1 text-warning" style={{ fontSize: "10px" }} />
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

// ── Tabs config ───────────────────────────────────────────────────────────────

export const TABS = [
  { key: "stories", label: "Stories", icon: "far fa-circle", skeleton: () => <StorySkeleton count={4} /> },
  { key: "posts",   label: "Posts",   icon: "fas fa-th",     skeleton: () => <MediaSkeleton count={8} /> },
  { key: "reels",   label: "Reels",   icon: "fas fa-film",   skeleton: () => <MediaSkeleton count={6} /> },
];

export const IDLE = { status: "idle",    data: null };
export const LOAD = { status: "loading", data: null };

// ── useViewerState — shared data-fetching logic ───────────────────────────────

const PRIVATE_MSG = {
  stories:    "This account is private. Stories are not available.",
  posts:      "This account is private. Posts are not available.",
  reels:      "This account is private. Reels are not available.",
  highlights: "This account is private. Highlights are not available.",
};

function isGhostProfile(data) {
  if (!data) return true;
  if (data.is_verified) return false;
  const followers = data.followers || 0;
  const following = data.following || 0;
  const postsCount = data.posts_count || 0;
  if (followers >= 1000 || following >= 100 || postsCount >= 1) return false;
  const name = (data.full_name || "").toLowerCase();
  if (name.includes("watch instagram stories") || name.includes("anonymous profile view")) return true;
  const pic = (data.profile_pic_url || data.profile_pic_full_url || "").toLowerCase();
  if (pic.includes("logo") || pic.includes("dumpor")) return true;
  const hasPosts = (data.posts || []).length > 0;
  const goodPic = pic && (
    pic.includes("cdninstagram") || pic.includes("imginn") || pic.includes("fbcdn")
    || pic.includes("insta-stories-viewer")
  );
  return !hasPosts && !goodPic && followers === 0 && following === 0 && postsCount === 0;
}

function isNotFoundError(data) {
  const m = String(data?.error || "").toLowerCase();
  return m.includes("does not exist") || m.includes("not found") || m.includes("not_found");
}

function buildAnonymousProfile(username) {
  return {
    username,
    full_name: username,
    biography: "",
    followers: 0,
    following: 0,
    posts_count: 0,
    profile_pic_url: "",
    profile_pic_full_url: "",
    is_private: false,
    is_verified: false,
    external_url: "",
    posts: [],
    anonymous_view: true,
  };
}

export function useViewerState() {
  const [searchLoading, setSearchLoading] = useState(false);
  const [profileEnriching, setProfileEnriching] = useState(false);
  const [error,         setError]         = useState(null);
  const [profile,       setProfile]       = useState(null);
  const [activeTab,     setActiveTab]     = useState("posts");
  const [tabData,       setTabData]       = useState({
    stories: IDLE, posts: IDLE, reels: IDLE, highlights: IDLE,
  });

  const searchId    = useRef(0);
  const currentUser = useRef("");
  const tabsFetchedRef = useRef({ id: 0, stories: false, posts: false });
  const tabHasItemsRef = useRef({ stories: false, posts: false });
  const postsPoolRef = useRef([]);
  const postsReadyRef = useRef(new Set());
  const postsBatchStartRef = useRef(0);
  const postsNextCursorRef = useRef(null);
  const postsHasMoreApiRef = useRef(false);
  const postsExhaustedRef = useRef(false);
  const postsBatchTimerRef = useRef(null);
  const tabDataRef = useRef(tabData);
  const profileRef = useRef(profile);
  tabDataRef.current = tabData;
  profileRef.current = profile;
  const storiesResolvedRef = useRef(false);

  const resetFetchGuards = (id) => {
    tabsFetchedRef.current = { id, stories: false, posts: false };
    tabHasItemsRef.current = { stories: false, posts: false };
    postsPoolRef.current = [];
    postsReadyRef.current = new Set();
    postsBatchStartRef.current = 0;
    postsNextCursorRef.current = null;
    postsHasMoreApiRef.current = false;
    postsExhaustedRef.current = false;
    if (postsBatchTimerRef.current) {
      clearTimeout(postsBatchTimerRef.current);
      postsBatchTimerRef.current = null;
    }
    storiesResolvedRef.current = false;
  };

  const schedulePostsBatchReady = useCallback((id) => {
    if (postsBatchTimerRef.current) clearTimeout(postsBatchTimerRef.current);
    postsBatchTimerRef.current = setTimeout(() => {
      if (searchId.current !== id) return;
      setTabData((prev) => {
        if (!prev.posts?.data?.length || prev.posts?.batchReady) return prev;
        return { ...prev, posts: { ...prev.posts, batchReady: true } };
      });
    }, POSTS_BATCH_READY_MS);
  }, []);

  const resolvePostsHasMore = (shownLen, poolLen, cursor = postsNextCursorRef.current) => {
    if (postsExhaustedRef.current) return false;
    return computePostsHasMore(
      shownLen,
      poolLen,
      cursor,
      postsHasMoreApiRef.current,
      profileRef.current?.posts_count || 0,
    );
  };

  const handlePostReady = useCallback((index) => {
    const batchStart = postsBatchStartRef.current;
    if (index < batchStart) return;
    postsReadyRef.current.add(index);
    setTabData((prev) => {
      const len = (prev.posts?.data || []).length;
      const batchSize = len - batchStart;
      if (batchSize <= 0) return prev;
      let readyInBatch = 0;
      for (let i = batchStart; i < len; i++) {
        if (postsReadyRef.current.has(i)) readyInBatch += 1;
      }
      if (readyInBatch >= batchSize) {
        if (postsBatchTimerRef.current) {
          clearTimeout(postsBatchTimerRef.current);
          postsBatchTimerRef.current = null;
        }
        return { ...prev, posts: { ...prev.posts, batchReady: true } };
      }
      return prev;
    });
  }, []);

  const isTabFetched = (id, tab) =>
    tabsFetchedRef.current.id === id && tabsFetchedRef.current[tab];

  const setTab = (key, update) =>
    setTabData((prev) => ({ ...prev, [key]: { ...prev[key], ...update } }));

  const applyAnonymousProfile = (u, id) => {
    applyProfileAndTabs(buildAnonymousProfile(u), u, id);
  };

  const applyProfileAndTabs = (data, u, id) => {
    setProfile(data);
    if (data.is_private) {
      setActiveTab("posts");
      setTabData({
        stories:    { status: "private", data: PRIVATE_MSG.stories    },
        posts:      data.posts?.length
                      ? { status: "done",    data: data.posts }
                      : { status: "private", data: PRIVATE_MSG.posts  },
        reels:      { status: "private", data: PRIVATE_MSG.reels      },
        highlights: { status: "private", data: PRIVATE_MSG.highlights },
      });
    } else {
      loadStoriesFirst(u, id);
    }
  };

  const enrichProfileFull = async (u, id) => {
    setProfileEnriching(true);
    try {
      for (const fresh of [false, true]) {
        const res  = await fetchProfileData(u, "profile", { fresh });
        const data = await res.json();
        if (searchId.current !== id) return;
        if (!res.ok || data.error || isGhostProfile(data)) continue;
        setProfile((prev) => {
          const merged = { ...(prev || {}), ...data };
          if ((merged.posts_count || 0) === 0 && (prev?.posts_count || 0) > 0) {
            merged.posts_count = prev.posts_count;
          }
          if ((merged.posts_count || 0) === 0 && postsPoolRef.current.length > 0) {
            merged.posts_count = postsPoolRef.current.length;
          }
          delete merged.anonymous_view;
          return merged;
        });
        return;
      }
    } catch {
      /* preview already shown — ignore background enrich failures */
    } finally {
      if (searchId.current === id) setProfileEnriching(false);
    }
  };

  const refreshProfileStats = async (u, id) => {
    const cur = profileRef.current;
    if (!cur) return;
    const needsStats =
      (cur.followers || 0) === 0
      && (cur.following || 0) === 0
      && (cur.posts_count || 0) === 0;
    if (!needsStats) return;
    try {
      const res = await fetchProfileData(u, "profile", { fresh: true });
      const data = await res.json();
      if (searchId.current !== id || !res.ok || data.error || isGhostProfile(data)) return;
      setProfile((prev) => {
        if (!prev) return prev;
        const merged = { ...prev, ...data };
        if ((merged.posts_count || 0) === 0 && postsPoolRef.current.length > 0) {
          merged.posts_count = postsPoolRef.current.length;
        }
        delete merged.anonymous_view;
        return merged;
      });
    } catch {
      /* optional background refresh */
    }
  };

  const search = async (rawUsername) => {
    const u = rawUsername.trim().replace(/^@/, "");
    if (!u) return;
    if (!USERNAME_PATTERN.test(u)) {
      setError("Invalid Instagram username format");
      return;
    }

    const id = ++searchId.current;
    currentUser.current = u;
    resetFetchGuards(id);

    setSearchLoading(true);
    setProfileEnriching(false);
    setError(null);
    setProfile(null);
    setActiveTab("stories");
    setTabData({ stories: LOAD, posts: IDLE, reels: IDLE, highlights: IDLE });

    let previewShown = false;

    try {
      // Phase 1 — fast preview (avatar + stats, usually under 20s)
      try {
        const quickRes  = await fetchProfileData(u, "profile", { quick: true });
        const quickData = await quickRes.json();
        if (searchId.current !== id) return;

        if (quickRes.ok && !quickData.error && !isGhostProfile(quickData)) {
          previewShown = true;
          applyProfileAndTabs(quickData, u, id);
          setSearchLoading(false);
          enrichProfileFull(u, id);
          return;
        }
        if (!previewShown && isNotFoundError(quickData)) {
          previewShown = true;
          applyAnonymousProfile(u, id);
          setSearchLoading(false);
          enrichProfileFull(u, id);
          return;
        }
      } catch {
        /* fall through to full profile fetch */
      }

      // Phase 2 — full profile (may take 1–2 min on hard accounts)
      for (const fresh of [false, true]) {
        const res  = await fetchProfileData(u, "profile", { fresh });
        const data = await res.json();
        if (searchId.current !== id) return;

        if (!res.ok || data.error) {
          if (!previewShown && isNotFoundError(data)) {
            applyAnonymousProfile(u, id);
            enrichProfileFull(u, id);
            return;
          }
          if (!previewShown && !fresh) continue;
          if (!previewShown) {
            setError(toUserFacingError(data.error || "Failed to fetch profile.", "profile"));
            setProfile(null);
            setTabData({ stories: IDLE, posts: IDLE, reels: IDLE, highlights: IDLE });
          }
          return;
        }

        if (isGhostProfile(data)) {
          if (!fresh) continue;
          if (!previewShown) {
            applyAnonymousProfile(u, id);
            enrichProfileFull(u, id);
          }
          return;
        }

        applyProfileAndTabs(data, u, id);
        return;
      }

    } catch {
      if (searchId.current !== id) return;
      if (!previewShown) {
        setError("Network error. Please try again.");
        setTabData({ stories: IDLE, posts: IDLE, reels: IDLE, highlights: IDLE });
      }
    } finally {
      if (searchId.current === id) setSearchLoading(false);
    }
  };

  const fetchStoriesOnce = async (u, id) => {
    if (isTabFetched(id, "stories")) {
      storiesResolvedRef.current = true;
      return tabHasItemsRef.current.stories;
    }
    tabsFetchedRef.current.stories = true;

    setTab("stories", { status: "loading", data: [] });
    try {
      let res = await fetchProfileData(u, "stories");
      let data = await res.json().catch(() => ({}));
      if (
        res.ok && !data.error && data.cached
        && (data.stories || []).length <= 1
        && (profileRef.current?.is_verified || (profileRef.current?.followers || 0) >= 10000)
      ) {
        const freshRes = await fetchProfileData(u, "stories", { fresh: true });
        const freshData = await freshRes.json().catch(() => ({}));
        if (freshRes.ok && !freshData.error) {
          res = freshRes;
          data = freshData;
        }
      }
      if (searchId.current !== id) return false;
      if (data.error) {
        setTab("stories", { status: "error", data: toUserFacingError(data.error, "stories") });
        tabHasItemsRef.current.stories = false;
        return false;
      }
      let stories = data.stories || [];
      if (stories.length === 0) {
        const freshRes = await fetchProfileData(u, "stories", { fresh: true });
        const freshData = await freshRes.json().catch(() => ({}));
        if (freshRes.ok && !freshData.error && (freshData.stories || []).length > 0) {
          res = freshRes;
          data = freshData;
          stories = freshData.stories || [];
        }
      }
      const hasItems = stories.length > 0;
      const nextCursor = data.next_cursor || data.nextCursor || null;
      setTab("stories", {
        status: "done",
        data: stories,
        nextCursor,
        hasMore: data.has_more === true || !!nextCursor,
        loadingMore: false,
        streaming: false,
        cached: !!data.cached,
        empty: !hasItems,
      });
      tabHasItemsRef.current.stories = hasItems;
      return hasItems;
    } catch {
      if (searchId.current !== id) return false;
      setTab("stories", { status: "error", data: "Failed to load stories. Please try again." });
      tabHasItemsRef.current.stories = false;
      return false;
    } finally {
      storiesResolvedRef.current = true;
    }
  };

  const fetchPostsOnce = async (u, id) => {
    if (isTabFetched(id, "posts")) return tabHasItemsRef.current.posts;
    tabsFetchedRef.current.posts = true;

    setTab("posts", { status: "loading", data: [] });
    try {
      let res = await fetchProfileData(u, "posts");
      let data = await res.json().catch(() => ({}));
      const expectedPosts = profileRef.current?.posts_count || 0;
      const gotPosts = (data.posts || []).length;
      const shouldRetryFresh =
        expectedPosts > 0
        && (
          !res.ok
          || data.error
          || gotPosts === 0
          || (data.cached && gotPosts <= 1 && expectedPosts > 3)
        );
      if (shouldRetryFresh) {
        const freshRes = await fetchProfileData(u, "posts", { fresh: true });
        const freshData = await freshRes.json().catch(() => ({}));
        if (freshRes.ok && !freshData.error && (freshData.posts || []).length > 0) {
          res = freshRes;
          data = freshData;
        } else if (freshRes.ok && !freshData.error && !data.error) {
          res = freshRes;
          data = freshData;
        }
      }
      if (searchId.current !== id) return false;
      if (data.error) {
        setTab("posts", { status: "error", data: toUserFacingError(data.error, "posts") });
        tabHasItemsRef.current.posts = false;
        return false;
      }
      const pool = data.posts || [];
      const nextCursor = postsApiCursor(data);
      postsPoolRef.current = pool;
      postsNextCursorRef.current = nextCursor;
      postsHasMoreApiRef.current = postsHasMoreFromApi(data);
      postsReadyRef.current = new Set();
      postsBatchStartRef.current = 0;
      const initial = pool.slice(0, POSTS_INITIAL);
      const hasItems = initial.length > 0;
      const hasMoreVal = resolvePostsHasMore(initial.length, pool.length, nextCursor);
      if (!hasMoreVal && expectedPosts > initial.length) {
        postsNextCursorRef.current = postsSyntheticCursor(pool.length, expectedPosts);
        postsHasMoreApiRef.current = !!postsNextCursorRef.current;
      }
      setTab("posts", {
        status: "done",
        data: initial,
        nextCursor: postsNextCursorRef.current ?? nextCursor,
        hasMore: resolvePostsHasMore(initial.length, pool.length, postsNextCursorRef.current ?? nextCursor),
        batchReady: initial.length === 0,
        loadingMore: false,
        streaming: false,
        empty: pool.length === 0,
      });
      if (initial.length > 0) schedulePostsBatchReady(id);
      tabHasItemsRef.current.posts = hasItems;
      if (hasItems) {
        setProfile((prev) => {
          if (!prev || (prev.posts_count || 0) > 0) return prev;
          return { ...prev, posts_count: Math.max(pool.length, initial.length) };
        });
        refreshProfileStats(u, id);
      }
      return hasItems;
    } catch {
      if (searchId.current !== id) return false;
      setTab("posts", { status: "error", data: "Failed to load posts. Please try again." });
      tabHasItemsRef.current.posts = false;
      return false;
    }
  };

  const fetchTabClassic = async (tab, u, id) => {
    setTab(tab, LOAD);
    try {
      const res  = await fetchProfileData(u, tab, { fresh: false });
      const data = await res.json();
      if (searchId.current !== id) return false;
      if (data.error) {
        setTab(tab, { status: "error", data: toUserFacingError(data.error, tab) });
        return false;
      }
      const items = tab === "posts"
        ? (data.posts || [])
        : (data[tab] || data.posts || data.stories || []);
      setTab(tab, {
        status: "done",
        data: items,
        nextCursor: null,
        hasMore: false,
        loadingMore: false,
        streaming: false,
      });
      return items.length > 0;
    } catch {
      if (searchId.current !== id) return false;
      setTab(tab, { status: "error", data: "Failed to load. Please try again." });
      return false;
    }
  };

  const fetchTab = async (tab, u, id) => {
    if (tab === "stories") return fetchStoriesOnce(u, id);
    if (tab === "posts") return fetchPostsOnce(u, id);
    await fetchTabClassic(tab, u, id);
  };

  const ensurePostsFetched = async (u, id) => {
    if (isTabFetched(id, "posts")) return;
    await fetchPostsOnce(u, id);
  };

  // Search: stories API only. Posts on tab click or after 30s / empty stories.
  const loadStoriesFirst = async (u, id) => {
    setTab("stories", { status: "loading", data: [] });

    let timeoutId;
    const onGiveUp = () => {
      if (searchId.current !== id || storiesResolvedRef.current) return;
      setActiveTab("posts");
      ensurePostsFetched(u, id);
    };
    timeoutId = setTimeout(onGiveUp, STORIES_GIVE_UP_MS);

    try {
      const hasStories = await fetchStoriesOnce(u, id);
      if (searchId.current !== id) return;
      if (!hasStories) {
        setActiveTab("posts");
        await ensurePostsFetched(u, id);
      }
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const loadMoreStories = async () => {
    const id = searchId.current;
    const storiesTab = tabDataRef.current.stories;
    const cursor = storiesTab?.nextCursor;
    const u = currentUser.current;
    if (!cursor || storiesTab?.loadingMore || storiesTab?.status !== "done") return;

    const keep = storiesTab.data || [];
    setTab("stories", { loadingMore: true });
    try {
      const res = await fetchProfileData(u, "stories", { cursor });
      const data = await res.json().catch(() => ({}));
      if (searchId.current !== id) return;
      if (data.error) {
        setTab("stories", { loadingMore: false });
        return;
      }
      const incoming = data.stories || [];
      if (!incoming.length) {
        setTab("stories", { loadingMore: false, hasMore: false, nextCursor: null });
        return;
      }
      const merged = mergeStories(keep, incoming);
      const nextCursor = data.next_cursor || data.nextCursor || null;
      setTab("stories", {
        status: "done",
        data: merged,
        nextCursor,
        hasMore: data.has_more === true || !!nextCursor,
        loadingMore: false,
        cached: storiesTab.cached || !!data.cached,
        empty: merged.length === 0,
      });
    } catch {
      if (searchId.current !== id) return;
      setTab("stories", { loadingMore: false });
    }
  };

  const loadMorePosts = async () => {
    const id = searchId.current;
    const postsTab = tabDataRef.current.posts;
    if (!postsTab?.hasMore || postsTab?.loadingMore || !postsTab?.batchReady) return;

    setTab("posts", { loadingMore: true, batchReady: false, streaming: true, loadMoreNotice: null });

    let pool = postsPoolRef.current;
    let current = postsTab.data || [];
    let nextCursor = postsTab.nextCursor ?? postsNextCursorRef.current;
    const postsCount = profileRef.current?.posts_count || 0;
    let lastFetch = null;
    let fetchFailed = false;

    if (current.length >= pool.length && !nextCursor) {
      nextCursor = postsSyntheticCursor(pool.length, postsCount);
      if (nextCursor) postsNextCursorRef.current = nextCursor;
    }

    while (current.length >= pool.length && nextCursor) {
      try {
        const res = await fetchProfileData(currentUser.current, "posts", { cursor: nextCursor });
        const data = await res.json().catch(() => ({}));
        lastFetch = data;
        if (searchId.current !== id) return;
        if (data.error) {
          setTab("posts", {
            loadingMore: false,
            batchReady: true,
            streaming: false,
            loadMoreNotice: toUserFacingError(data.error, "posts"),
          });
          return;
        }
        const incoming = data.posts || [];
        pool = mergePosts(pool, incoming);
        postsPoolRef.current = pool;
        nextCursor = postsApiCursor(data);
        if (!nextCursor && incoming.length) {
          nextCursor = postsSyntheticCursor(pool.length, postsCount);
        }
        postsNextCursorRef.current = nextCursor;
        postsHasMoreApiRef.current = postsHasMoreFromApi(data);
        current = tabDataRef.current.posts?.data || current;
        if (!incoming.length) {
          if (postsFetchExhausted(data)) {
            postsExhaustedRef.current = true;
            postsNextCursorRef.current = null;
            postsHasMoreApiRef.current = false;
          }
          break;
        }
      } catch {
        if (searchId.current !== id) return;
        fetchFailed = true;
        break;
      }
    }

    const next = pool.slice(current.length, current.length + POSTS_LOAD_MORE);
    if (!next.length) {
      if (fetchFailed) {
        setTab("posts", {
          hasMore: true,
          loadingMore: false,
          batchReady: true,
          streaming: false,
          loadMoreNotice: "Network error while loading more posts. Tap See more to try again.",
        });
        return;
      }
      const notice = lastFetch?.load_more_message
        || postsLoadMoreNotice(current.length, postsCount);
      postsExhaustedRef.current = true;
      postsHasMoreApiRef.current = false;
      postsNextCursorRef.current = null;
      setTab("posts", {
        hasMore: false,
        loadingMore: false,
        batchReady: true,
        streaming: false,
        loadMoreNotice: notice,
      });
      return;
    }

    postsBatchStartRef.current = current.length;
    postsReadyRef.current = new Set();
    const merged = [...current, ...next];
    const hasMoreAfter = resolvePostsHasMore(merged.length, pool.length, postsNextCursorRef.current);
    setTab("posts", {
      status: "done",
      data: merged,
      nextCursor: postsNextCursorRef.current,
      hasMore: hasMoreAfter,
      batchReady: false,
      loadingMore: false,
      streaming: false,
      loadMoreNotice: null,
    });
    schedulePostsBatchReady(id);
  };

  const clickTab = (tab) => {
    setActiveTab(tab);
    const id = searchId.current;
    const current = tabData[tab];

    // Already fetched this search — switch tab only, no API.
    if (isTabFetched(id, tab)) return;
    if (current.status === "done" || current.status === "loading" || current.status === "private") return;

    // Posts: first click only (one API call per search).
    if (tab === "posts" && current.status === "idle") {
      fetchPostsOnce(currentUser.current, id);
      return;
    }

    // Stories load on search only — never on tab click.
    if (tab === "stories") return;

    fetchTabClassic(tab, currentUser.current, id);
  };

  const retryTab = (tab) => {
    const id = searchId.current;
    if (tab === "stories" || tab === "posts") {
      tabsFetchedRef.current[tab] = false;
      tabHasItemsRef.current[tab] = false;
    }
    fetchTab(tab, currentUser.current, id);
  };

  const retrySearch = () => {
    if (currentUser.current) search(currentUser.current);
  };

  const renderTabContent = (overrideTab) => {
    const tab = overrideTab || activeTab;
    if (!tab) return null;
    const { status, data } = tabData[tab];
    const tabCfg = TABS.find((t) => t.key === tab);

    if (status === "idle" || status === "loading") return tabCfg?.skeleton();

    if (status === "private") return (
      <div className="text-center py-5">
        <i className="fas fa-lock fa-2x d-block mb-3" style={{ color: "#e1306c", opacity: 0.6 }} />
        <p className="text-muted mb-0">{data}</p>
      </div>
    );

    if (status === "error") return (
      <div className="text-center py-4">
        <i className="fas fa-exclamation-circle fa-2x d-block mb-3 text-warning opacity-75" />
        <p className="text-muted mb-3" style={{ fontSize: "14px" }}>{data}</p>
        <button
          className="btn btn-sm btn-outline-secondary"
          onClick={() => retryTab(tab)}
        >
          <i className="fas fa-redo me-2" />Try Again
        </button>
      </div>
    );

    if (tab === "stories") {
      const storiesTab = tabData.stories;
      return (
        <StoriesGrid
          items={data}
          cached={storiesTab.cached}
          hasMore={!!storiesTab.hasMore}
          loadingMore={!!storiesTab.loadingMore}
          onLoadMore={loadMoreStories}
        />
      );
    }
    if (tab === "posts") {
      const postsTab = tabData.posts;
      return (
        <MediaGrid
          items={data}
          hasMore={!!postsTab.hasMore}
          canLoadMore={!!postsTab.batchReady}
          loadingMore={!!postsTab.loadingMore}
          loadingSlots={POSTS_LOAD_MORE}
          streaming={!!postsTab.streaming}
          loadMoreNotice={postsTab.loadMoreNotice || null}
          onItemReady={handlePostReady}
          onLoadMore={loadMorePosts}
        />
      );
    }
    if (tab === "reels")      return <MediaGrid     items={data} />;
    if (tab === "highlights") return <HighlightsGrid items={data} />;
    return null;
  };

  return {
    searchLoading, profileEnriching, error, profile, activeTab, tabData,
    search, clickTab, retrySearch, renderTabContent,
  };
}
