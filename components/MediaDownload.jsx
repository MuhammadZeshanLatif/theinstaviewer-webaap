"use client";

import { useState, useRef } from "react";
import s from "./DownloaderTool.module.css";

// Instagram/Facebook video downloader API
const META_DOWNLOAD_API = "https://facebookvideo-downloader-backend.vercel.app/api/meta/download";

const RAPIDCDN_ORIGIN = "https://d.rapidcdn.app";

const fetchMediaByUrl = (mediaUrl) =>
  fetch(`${META_DOWNLOAD_API}?url=${encodeURIComponent(mediaUrl)}`);

// Trim pasted links and add https:// when missing.
const normalizeInputUrl = (raw) => {
  const url = String(raw || "").trim();
  if (!url) return "";
  return /^https?:\/\//i.test(url) ? url : `https://${url.replace(/^\/+/, "")}`;
};

// API media paths can be relative to the rapidcdn origin.
const resolveMediaUrl = (url) => {
  const trimmed = typeof url === "string" ? url.trim() : "";
  if (!trimmed || /^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  if (trimmed.startsWith("/")) return `${RAPIDCDN_ORIGIN}${trimmed}`;
  return trimmed;
};

// Response shape: { success, data: { status, msg?, data: [ { url, thumbnail, resolution? } ] } }
const parseMediaItems = (payload) => {
  const inner = payload?.success ? payload.data : null;
  if (!inner) return [];
  let items = [];
  if (Array.isArray(inner.data)) items = inner.data;
  else if (Array.isArray(inner)) items = inner;
  else if (inner.url) items = [inner];
  return items
    .map((item) => ({ ...item, url: resolveMediaUrl(item?.url), thumbnail: resolveMediaUrl(item?.thumbnail) }))
    .filter((item) => item.url);
};

// The API sends no filename; the rapidcdn token (JWT) carries the original CDN url,
// whose extension tells video from photo.
const isVideoItem = (item) => {
  if (item.filename) return /\.mp4/i.test(item.filename);
  if (item.resolution) return true;
  try {
    const token = new URL(item.url).searchParams.get("token");
    const b64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { url } = JSON.parse(atob(b64));
    return /\.mp4$/i.test(new URL(url).pathname);
  } catch {
    return false;
  }
};

// ── useMediaDownload ──────────────────────────────────────────────────────────
const MEDIA_URL_RE = /(instagram\.com|instagr\.am|facebook\.com|fb\.watch)\//i;

export const isMediaUrl = (raw) => MEDIA_URL_RE.test(normalizeInputUrl(raw));

/** Fetch state for a pasted Instagram/Facebook link. `labels` = downloader hero copy. */
export function useMediaDownload(labels) {
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState(null);

  const download = async (raw) => {
    const trimmed = normalizeInputUrl(raw);
    if (!trimmed) return;
    if (!MEDIA_URL_RE.test(trimmed)) {
      setResult(null);
      setError(labels.invalidUrl);
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res  = await fetchMediaByUrl(trimmed);
      const data = await res.json();
      const items = parseMediaItems(data);
      if (!res.ok || !items.length) {
        // Upstream errors (e.g. "Cannot read properties of undefined") are not user-facing.
        setError(data?.message || labels.fetchError);
      } else {
        setResult(items);
      }
    } catch {
      setError(labels.networkError);
    } finally {
      setLoading(false);
    }
  };

  return { loading, result, error, setError, download };
}

// ── DownloadBtn ───────────────────────────────────────────────────────────────
// rapidcdn serves media with Content-Disposition: attachment, so a plain link
// downloads in place — no blob buffering of large videos in memory.
export function DownloadBtn({ url, filename, label = "Download" }) {
  if (!url) return null;
  return (
    <a
      href={url}
      download={filename}
      rel="noopener noreferrer nofollow"
      className="btn btn-primary d-flex align-items-center gap-2"
      style={{ color: "#fff", textDecoration: "none" }}
    >
      <i className="fas fa-download" aria-hidden="true" />
      {label}
    </a>
  );
}

// ── ResultSkeleton — LinkedIn-style ──────────────────────────────────────────
export function ResultSkeleton() {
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
export function VideoPlayer({ src, poster, labels }) {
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
            alt={labels.videoThumbnail}
            style={{ width: "100%", maxHeight: 420, objectFit: "cover", display: "block" }}
          />
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(to bottom, rgba(0,0,0,.15) 0%, rgba(0,0,0,.05) 40%, rgba(0,0,0,.45) 100%)",
          }} aria-hidden="true" />
          <button
            type="button"
            onClick={handlePlay}
            aria-label={labels.playVideo}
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
export function ResultPanel({ result, labels }) {
  const items = result;
  if (!items || items.length === 0) return null;

  return (
    <div>
      {items.map((item, idx) => {
        const isVideo = isVideoItem(item);
        const filename = item.filename || `instagram-media-${idx + 1}.${isVideo ? "mp4" : "jpg"}`;
        return (
          <article key={idx} className={s.resultCard} aria-label={labels.resultLabel}>
            <div className={s.resultMedia}>
              {isVideo ? (
                <VideoPlayer src={item.url} poster={item.thumbnail} labels={labels} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.thumbnail || item.url}
                  alt={labels.resultLabel}
                  style={{ width: "100%", maxHeight: 420, objectFit: "contain" }}
                />
              )}
            </div>
            <div className={s.resultActions}>
              <DownloadBtn
                url={item.url}
                filename={filename}
                label={isVideo ? labels.downloadVideo : labels.downloadPhoto}
              />
              {isVideo && item.thumbnail && (
                <DownloadBtn
                  url={item.thumbnail}
                  filename={filename.replace(".mp4", "-thumb.jpg")}
                  label={labels.downloadThumbnail}
                />
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

