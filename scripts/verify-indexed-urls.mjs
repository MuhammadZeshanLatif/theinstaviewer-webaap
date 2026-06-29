/**
 * Verify indexed/live URLs return HTTP 200 after deploy.
 * Usage: node scripts/verify-indexed-urls.mjs
 */
const BASE = "https://theinstaviewer.com";

const URLS = [
  "/",
  "/blog/",
  "/vi/",
  "/fr/",
  "/de/",
  "/tr/",
  "/it/",
  "/es/",
  "/ko/",
  "/ar/",
  "/pt-BR/",
  "/fr/blogs/",
  "/es/blogs/",
  "/ar/blogs/",
  "/vi/blogs/",
  "/ko/blogs/",
  "/tr/blogs/",
  "/it/blogs/",
  "/blog/tools/is-using-instanavigation-and-anonymous-insta-story-views-affect-algorithms.html",
  "/blog/tools/best-instagram-story-viewers-2025-comparison.html",
  "/blog/tools/fix-instagram-sound-issues-best-speaker-cleaner-tips-for-distorted-audio.html",
  "/blog/tools/enhancing-online-experiences-beyond-instagram-with-delta-executor.html",
  "/blog/guides/how-to-conduct-competitor-analysis-on-instagram-using-ig-story-viewer.html",
  "/blog/guides/mastering-instagram-seo-in-2025.html",
  "/blog/guides/introduction-of-vertical-design-in-insta-story-highlights.html",
  "/blog/guides/best-ways-to-save-instagram-stories.html",
  "/blog/guides/how-to-fix-insta-login-issues-best-tips-for-users.html",
  "/blog/advice/how-location-tags-boost-insta-story-2025.html",
  "/blog/advice/carousel-trends-2026.html",
  "/blog/advice/how-android-security-features-protect-social-media-accounts.html",
  "/blog/advice/how-to-optimize-your-pc-for-faster-instagram-video-rendering.html",
  "/blog/advice/how-to-skyrocket-your-instagram-story-views.html",
  "/blog/instagram-marketing/the-golden-era-of-social-media.html",
  "/blog/instagram-marketing/instaup-apk-and-how-users-think-about-control-on-social-platforms.html",
  "/blog/instagram-marketing/5-manychat-features-to-build-connections-on-instagram.html",
  "/blog/digital-life/how-people-manage-time-privacy-and-digital-access-in-everyday-online-life.html",
];

async function check(path, attempt = 1) {
  const url = `${BASE}${path}`;
  try {
    const res = await fetch(url, { redirect: "follow" });
    if (!res.ok && attempt < 4) {
      await new Promise((r) => setTimeout(r, 4000));
      return check(path, attempt + 1);
    }
    return { path, url, status: res.status, ok: res.ok };
  } catch (err) {
    if (attempt < 4) {
      await new Promise((r) => setTimeout(r, 4000));
      return check(path, attempt + 1);
    }
    return { path, url, status: 0, ok: false, error: err.message };
  }
}

async function main() {
  const results = await Promise.all(URLS.map(check));
  const failed = results.filter((r) => !r.ok);

  for (const r of results) {
    console.log(`${r.ok ? "OK" : "FAIL"} ${r.status} ${r.path}`);
  }

  if (failed.length > 0) {
    console.error(`\n${failed.length} URL(s) failed verification:`);
    for (const f of failed) {
      console.error(`  ${f.status} ${f.url}${f.error ? ` (${f.error})` : ""}`);
    }
    process.exit(1);
  }

  console.log(`\nAll ${results.length} indexed URLs returned 200.`);
}

main();
