import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const LEGACY_BLOG = path.join(ROOT, "legacy-site", "blog");
const PUBLIC_BLOG = path.join(ROOT, "public", "blog");

/** Minimal inline copies — keep in sync with lib/blogMetaOverrides.js and lib/htmlTransforms.js */
const BLOG_POST_META_OVERRIDES = {
  "guides/instagram-story-mistakes-that-are-killing-your-reach.html": {
    title: "Instagram Story Mistakes to Avoid | TheInstaViewer",
  },
  "advice/instagram-algorithm-2026.html": {
    title: "Instagram Algorithm 2026: Ranking Guide",
  },
  "instagram-marketing/four-main-engagement-pillars-to-increase-instagram-engagement.html": {
    title: "4 Instagram Engagement Pillars | TheInstaViewer",
  },
  "advice/instagram-new-features-the-latest-rollouts-you-need-to-know.html": {
    title: "New Instagram Features in 2026 | TheInstaViewer",
  },
  "tools/snaptroid-and-why-users-care-about-how-they-view-social-content.html": {
    title: "Snaptroid and Private Social Viewing",
  },
  "advice/hooks-100-vs-10000-views.html": {
    title: "Instagram Hooks: 100 vs 10,000 Views",
  },
  "guides/instagram-edits-app-guide.html": {
    title: "Instagram Edits App Guide | TheInstaViewer",
  },
  "tools/the-digital-tool-quietly-transforming-education-in-morocco.html": {
    title: "Massar Service: Morocco Education Tool",
  },
  "tools/from-social-media-insights-to-pc-performance-digital-tools-explained.html": {
    title: "Social Media Insights and PC Performance Tools",
  },
  "instagram-marketing/how-to-build-your-personal-brand-on-instagram.html": {
    title: "Build Your Personal Brand on Instagram",
  },
  "tools/is-using-instanavigation-and-anonymous-insta-story-views-affect-algorithms.html": {
    title: "Is InstaNavigation Story Viewing Safe? | TheInstaViewer",
    description:
      "Learn whether InstaNavigation and anonymous Instagram story viewers are safe to use and how they may affect privacy and viewing behavior.",
  },
  "tools/best-instagram-story-viewers-2025-comparison.html": {
    title: "Best Instagram Story Viewers in 2026 | TheInstaViewer",
    description:
      "Compare the best Instagram story viewer tools in 2026 for anonymous viewing, free access, downloads, and simple private browsing.",
  },
  "tools/fix-instagram-sound-issues-best-speaker-cleaner-tips-for-distorted-audio.html": {
    title: "Fix Instagram Sound Issues | TheInstaViewer",
    description:
      "Learn simple ways to fix Instagram sound issues, distorted audio, speaker problems, and improve your video viewing experience.",
  },
  "tools/enhancing-online-experiences-beyond-instagram-with-delta-executor.html": {
    title: "Enhancing Online Experiences Beyond Instagram",
    description:
      "Explore how online tools can improve digital experiences beyond Instagram, including access, usability, and smoother browsing.",
  },
  "guides/how-to-conduct-competitor-analysis-on-instagram-using-ig-story-viewer.html": {
    title: "Instagram Competitor Analysis Using Story Viewer",
    description:
      "Learn how to use an Instagram story viewer for competitor analysis, content research, story trends, and smarter social media planning.",
  },
  "guides/mastering-instagram-seo-in-2025.html": {
    title: "Mastering Instagram SEO in 2026 | TheInstaViewer",
    description:
      "Learn Instagram SEO tips for 2026, including profile optimization, keywords, hashtags, captions, and content visibility strategies.",
  },
  "guides/introduction-of-vertical-design-in-insta-story-highlights.html": {
    title: "Vertical Design in Instagram Story Highlights",
    description:
      "Learn how vertical design improves Instagram story highlights, profile appeal, mobile viewing, and content organization.",
  },
  "guides/best-ways-to-save-instagram-stories.html": {
    title: "Best Ways to Save Instagram Stories",
    description:
      "Discover the best ways to save Instagram stories safely, manage favorite content, and keep useful posts for later viewing.",
  },
  "guides/how-to-fix-insta-login-issues-best-tips-for-users.html": {
    title: "How to Fix Instagram Login Issues",
    description:
      "Learn practical tips to fix Instagram login issues, account access problems, app errors, and common sign-in troubles.",
  },
  "guides/how-to-change-fonts-on-instagram.html": {
    title: "Instagram Fonts: How to Change Fonts on Instagram Bio",
    description:
      "Learn how Instagram fonts use Unicode copy-paste, not real fonts. Change bio, captions and comments with free generators, plus clean styles and safety tips.",
  },
  "advice/how-location-tags-boost-insta-story-2025.html": {
    title: "How Location Tags Boost Instagram Stories",
    description:
      "Discover how Instagram location tags can increase story visibility, reach local audiences, and improve engagement in 2026.",
  },
  "advice/carousel-trends-2026.html": {
    title: "Current Carousel Trends to Follow in 2026",
    description:
      "Discover the latest Instagram carousel trends for 2026 and learn how to create scroll-stopping posts that improve reach and engagement.",
  },
  "advice/how-android-security-features-protect-social-media-accounts.html": {
    title: "Android Security for Social Media Accounts",
    description:
      "Learn how Android security features help protect social media accounts, privacy, logins, and personal data from common risks.",
  },
  "advice/how-to-optimize-your-pc-for-faster-instagram-video-rendering.html": {
    title: "Optimize Your PC for Instagram Video Rendering",
    description:
      "Learn how to optimize your PC for faster Instagram video rendering, smoother editing, better speed, and improved performance.",
  },
  "advice/how-to-skyrocket-your-instagram-story-views.html": {
    title: "How to Skyrocket Instagram Story Views",
    description:
      "Learn practical ways to increase Instagram story views with better content timing, engagement tactics, hashtags, and audience insights.",
  },
  "instagram-marketing/the-golden-era-of-social-media.html": {
    title: "The Golden Era of Social Media in 2026",
    description:
      "Explore why 2026 is becoming a major year for social media growth, creator tools, Instagram trends, and digital marketing opportunities.",
  },
  "instagram-marketing/instaup-apk-and-how-users-think-about-control-on-social-platforms.html": {
    title: "InstUp APK and Control on Social Platforms",
    description:
      "Learn how users think about control, growth, engagement, and platform behavior when using social media tools like InstUp APK.",
  },
  "instagram-marketing/5-manychat-features-to-build-connections-on-instagram.html": {
    title: "5 ManyChat Features for Instagram Connections",
    description:
      "Discover useful ManyChat features that help build stronger Instagram connections, automate replies, and improve audience engagement.",
  },
  "digital-life/how-people-manage-time-privacy-and-digital-access-in-everyday-online-life.html": {
    title: "Managing Time, Privacy and Digital Access",
    description:
      "Learn how people manage time, privacy, digital access, and everyday online habits across apps, platforms, and connected devices.",
  },
};

const SITE = "https://theinstaviewer.com";
const ORGANIZATION_ID = `${SITE}/#organization`;
const WEBSITE_ID = `${SITE}/#website`;
const LOCALES = ["en", "es", "fr", "de", "it", "ar", "tr", "vi", "pt-BR", "ko"];
const LEGACY_BLOG_LINKS = new Map([
  ["/blog/advise/", "/blog/advice/"],
  ["/blog/Digital life/", "/blog/digital-life/"],
  ["/blog/advice/how-location-tags-boost-insta-story-2026.html", "/blog/advice/how-location-tags-boost-insta-story-2025.html"],
  ["/blog/guides/mastering-instagram-seo-in-2026.html", "/blog/guides/mastering-instagram-seo-in-2025.html"],
  ["/blog/tools/best-instagram-story-viewers-2026-comparison.html", "/blog/tools/best-instagram-story-viewers-2025-comparison.html"],
  ["/blog/best-instagram-story-viewers-2026-comparison.html", "/blog/tools/best-instagram-story-viewers-2025-comparison.html"],
  ["/blog/is-using-instanavigation-anonymous-insta-story-views-safe-2026.html", "/blog/tools/is-using-instanavigation-and-anonymous-insta-story-views-affect-algorithms.html"],
  ["/blog/how-to-build-your-personal-brand-on-instagram.html", "/blog/instagram-marketing/how-to-build-your-personal-brand-on-instagram.html"],
  ["/blog/instagram-marketing-strategy-in-2026.html", "/blog/instagram-marketing/instagram-marketing-strategy-in-2026.html"],
  ["/blog/privacy/why-users-trust-anonymous-instagram-viewers.html", "/blog/tools/best-instagram-story-viewers-2025-comparison.html"],
  ["/blog/tools/how-to-watch-instagram-stories-anonymously-in-2026.html", "/blog/guides/best-ways-to-save-instagram-stories.html"],
  ["/blog/advice/how-to-skyrocket-your-instagram-story-views.html", "/blog/guides/instagram-story-mistakes-that-are-killing-your-reach.html"],
  ["/blog/advice/what-to-leave-behind-in-2026-to-win-in-2026.html", "/blog/advice/what-to-leave-behind-in-2025-to-win-in-2026.html"],
  ["/blog/privacy/instagram-privacy-protection-guide-2026.html", "/blog/tools/is-using-instanavigation-and-anonymous-insta-story-views-affect-algorithms.html"],
]);

function localePath(locale, subpath = "") {
  const tail = String(subpath || "").replace(/^\/+|\/+$/g, "");
  return tail ? `/${locale}/${tail}/` : `/${locale}/`;
}

function blogPostCanonicalUrl(relativePath) {
  const normalized = relativePath.replace(/\\/g, "/");
  const parts = normalized.split("/");
  const encoded = parts.map((seg) => encodeURIComponent(seg)).join("/");
  return `${SITE}/blog/${encoded}`;
}

function normalizeBlogArticlePage(rawHtml) {
  let html = rawHtml
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replaceAll(' src="../../assets/', ' src="/assets/')
    .replaceAll(' href="../../assets/', ' href="/assets/')
    .replaceAll(' href="../../favicon.ico"', ' href="/favicon.ico"')
    .replaceAll('href="../../index.html"', `href="${localePath("en")}"`)
    .replaceAll('href="../index.html"', 'href="/en/blog/"')
    .replaceAll('href="index.html"', 'href="/en/blog/"')
    .replaceAll('href="../../about.html"', 'href="/en/about/"')
    .replaceAll('href="../about.html"', 'href="/en/about/"')
    .replaceAll('href="../../contact.html"', 'href="/en/contact/"')
    .replaceAll('href="../contact.html"', 'href="/en/contact/"')
    .replaceAll('href="../../privacy.html"', 'href="/en/privacy-policy/"')
    .replaceAll('href="../privacy.html"', 'href="/en/privacy-policy/"')
    .replaceAll('href="../../terms.html"', 'href="/en/terms/"')
    .replaceAll('href="../terms.html"', 'href="/en/terms/"');

  for (const code of LOCALES) {
    const p = localePath(code);
    html = html
      .replaceAll(`href="../../${code}/"`, `href="${p}"`)
      .replaceAll(`href="../${code}/"`, `href="${p}"`);
  }

  html = html.replace(/href="\.\/([^"]+\.html)"/g, 'href="/blog/$1"');
  html = html.replace(/href="\.\.\/([^"]+\.html)"/g, 'href="/blog/$1"');

  for (const [legacy, canonical] of LEGACY_BLOG_LINKS) {
    html = html.replaceAll(legacy, canonical);
  }

  return html;
}

function applyOverrides(relativePath, rawHtml) {
  const key = relativePath.replace(/\\/g, "/");
  const override = BLOG_POST_META_OVERRIDES[key];
  const canonical = blogPostCanonicalUrl(key);
  let html = rawHtml;

  if (override?.title) {
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${override.title}</title>`);
    html = html.replace(
      /<meta\s+property="og:title"\s+content="[^"]*"/i,
      `<meta property="og:title" content="${override.title}"`,
    );
    html = html.replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"/i,
      `<meta name="twitter:title" content="${override.title}"`,
    );
  }

  if (override?.description) {
    html = html.replace(
      /<meta\s+name="description"\s+content="[^"]*"/i,
      `<meta name="description" content="${override.description}"`,
    );
    html = html.replace(
      /<meta\s+property="og:description"\s+content="[^"]*"/i,
      `<meta property="og:description" content="${override.description}"`,
    );
    html = html.replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"/i,
      `<meta name="twitter:description" content="${override.description}"`,
    );
  }

  if (/<link\s+rel="canonical"/i.test(html)) {
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"/i,
      `<link rel="canonical" href="${canonical}"`,
    );
  } else {
    html = html.replace(/<\/head>/i, `  <link rel="canonical" href="${canonical}">\n</head>`);
  }

  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"/i,
    `<meta property="og:url" content="${canonical}"`,
  );

  return html;
}

function extractMeta(html, tag) {
  const m = html.match(new RegExp(`<meta\\s+(?:name|property)="${tag}"\\s+content="([^"]*)"`, "i"));
  return m?.[1]?.trim() ?? "";
}
function extractTitle(html) {
  const m = html.match(/<title>([\s\S]*?)<\/title>/i);
  return m?.[1]?.trim().replace(/\s+/g, " ") ?? "";
}
function extractOgImage(html) {
  return extractMeta(html, "og:image") || "";
}

function injectBlogPostingSchema(html, relativePath) {
  const title = extractTitle(html);
  const description = extractMeta(html, "description");
  const author = extractMeta(html, "author") || "TheInstaViewer";
  const ogImage = extractOgImage(html);
  const canonical = blogPostCanonicalUrl(relativePath);
  const filePath = path.join(LEGACY_BLOG, relativePath);
  const stat = fs.statSync(filePath);
  const dateModified = stat.mtime.toISOString().split("T")[0];

  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    url: canonical,
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    author: /^the\s*insta\s*viewer$/i.test(author)
      ? { "@type": "Organization", "@id": ORGANIZATION_ID, name: "TheInstaViewer", url: SITE }
      : { "@type": "Person", name: author, worksFor: { "@id": ORGANIZATION_ID } },
    publisher: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: "TheInstaViewer",
      url: SITE,
      logo: {
        "@type": "ImageObject",
        url: `${SITE}/assets/images/TheInstaViewer-logo.webp`,
      },
    },
    dateModified,
  };
  if (ogImage) schema.image = ogImage.startsWith("http") ? ogImage : `${SITE}${ogImage.startsWith("/") ? ogImage : `/${ogImage}`}`;

  const tag = `<script type="application/ld+json">${JSON.stringify(schema)}</script>`;
  if (html.includes("application/ld+json")) return html;
  return html.replace(/<\/head>/i, `${tag}\n</head>`);
}

function normalizeArticleSchemaEntities(html, relativePath) {
  const canonical = blogPostCanonicalUrl(relativePath);
  return html.replace(
    /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi,
    (scriptTag, jsonText) => {
      try {
        const schema = JSON.parse(jsonText);
        const entities = Array.isArray(schema?.["@graph"]) ? schema["@graph"] : [schema];
        let changed = false;

        for (const entity of entities) {
          const types = Array.isArray(entity?.["@type"])
            ? entity["@type"]
            : [entity?.["@type"]];
          if (!types.some((type) => type === "Article" || type === "BlogPosting")) continue;

          const normalizeAuthor = (value) => {
            if (!value || typeof value !== "object") return value;
            const name = String(value.name || "").trim();
            if (value["@type"] === "Organization" || /^the\s*insta\s*viewer$/i.test(name)) {
              return { "@type": "Organization", "@id": ORGANIZATION_ID, name: "TheInstaViewer", url: SITE };
            }
            return { ...value, "@type": "Person", worksFor: { "@id": ORGANIZATION_ID } };
          };

          entity["@id"] = `${canonical}#article`;
          entity.url = canonical;
          entity.mainEntityOfPage = { "@type": "WebPage", "@id": canonical };
          entity.isPartOf = { "@id": WEBSITE_ID };
          entity.author = Array.isArray(entity.author)
            ? entity.author.map(normalizeAuthor)
            : normalizeAuthor(entity.author);
          entity.publisher = {
            ...(entity.publisher || {}),
            "@type": "Organization",
            "@id": ORGANIZATION_ID,
            name: "TheInstaViewer",
            url: SITE,
          };
          changed = true;
        }

        return changed
          ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>`
          : scriptTag;
      } catch {
        return scriptTag;
      }
    },
  );
}

function walkArticles(relativeDir, files = []) {
  const dirPath = path.join(LEGACY_BLOG, relativeDir);
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const rel = relativeDir ? `${relativeDir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      walkArticles(rel, files);
    } else if (
      entry.isFile() &&
      entry.name.endsWith(".html") &&
      entry.name !== "index.html" &&
      fs.statSync(path.join(dirPath, entry.name)).size > 0
    ) {
      files.push(rel.replace(/\\/g, "/"));
    }
  }
  return files;
}

function rmDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

rmDir(PUBLIC_BLOG);
fs.mkdirSync(PUBLIC_BLOG, { recursive: true });

const articles = walkArticles("");
let count = 0;

for (const relativePath of articles) {
  const raw = fs.readFileSync(path.join(LEGACY_BLOG, relativePath), "utf-8");
  let html = normalizeBlogArticlePage(raw);
  html = applyOverrides(relativePath, html);
  html = injectBlogPostingSchema(html, relativePath);
  html = normalizeArticleSchemaEntities(html, relativePath);

  const dest = path.join(PUBLIC_BLOG, relativePath);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html, "utf-8");
  count++;
}

console.log(`Synced ${count} blog articles to public/blog/`);

const now = new Date();
const futureWarnings = [];
for (const relativePath of articles) {
  const raw = fs.readFileSync(path.join(LEGACY_BLOG, relativePath), "utf-8");
  const dateMatch = raw.match(/"datePublished"\s*:\s*"([^"]+)"/);
  if (dateMatch) {
    const pubDate = new Date(dateMatch[1]);
    if (pubDate > now) {
      futureWarnings.push(`  ${relativePath}: datePublished=${dateMatch[1]}`);
    }
  }
}
if (futureWarnings.length > 0) {
  console.warn(`\n⚠ WARNING: ${futureWarnings.length} blog post(s) have future datePublished values:`);
  futureWarnings.forEach((w) => console.warn(w));
  console.warn("These dates may appear suspicious to search engines.\n");
}
