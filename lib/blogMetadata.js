import {
  BLOG_INDEX_META,
  BLOG_POST_META_OVERRIDES,
  blogPostCanonicalUrl,
} from "./blogMetaOverrides";

const SITE = "https://theinstaviewer.com";
const DEFAULT_SOCIAL_IMAGE = `${SITE}/assets/images/theinstaviewer-og-v2.webp`;
const ORGANIZATION_ID = `${SITE}/#organization`;
const WEBSITE_ID = `${SITE}/#website`;

function normalizeArticleAuthor(author) {
  if (!author || typeof author !== "object") return author;
  const name = String(author.name || "").trim();

  if (author["@type"] === "Organization" || /^the\s*insta\s*viewer$/i.test(name)) {
    return {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: "TheInstaViewer",
      url: SITE,
    };
  }

  return {
    ...author,
    "@type": "Person",
    worksFor: { "@id": ORGANIZATION_ID },
  };
}

function readMetaContent(rawHtml, pattern) {
  const match = rawHtml.match(pattern);
  return match?.[1]?.trim() ?? "";
}

function normalizeImageUrl(url) {
  if (!url) {
    return undefined;
  }
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  const cleaned = url
    .replace(/^\.\.\//, "")
    .replace(/^\.\//, "")
    .replace(/^assets\//, "/assets/");
  return `${SITE}${cleaned.startsWith("/") ? cleaned : `/${cleaned}`}`;
}

function setMetaContent(html, pattern, value) {
  if (!value) return html;
  if (pattern.test(html)) {
    return html.replace(pattern, (match) => {
      if (match.includes('content="')) {
        return match.replace(/content="[^"]*"/, `content="${value}"`);
      }
      return match;
    });
  }
  return html;
}

function setTitle(html, title) {
  if (!title) return html;
  return html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`);
}

function setCanonical(html, url) {
  if (!url) return html;
  if (/<link\s+rel="canonical"/i.test(html)) {
    return html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"/i,
      `<link rel="canonical" href="${url}"`,
    );
  }
  return html.replace(/<\/head>/i, `  <link rel="canonical" href="${url}">\n</head>`);
}

function synchronizeArticlePublishedDate(html) {
  const publishedMatch = html.match(/"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})(?:T[^"]*)?"/i);
  if (!publishedMatch) return html;

  const publishedDate = publishedMatch[1];
  const displayDate = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${publishedDate}T00:00:00Z`));

  let normalized = html.replace(
    /(<meta\s+property="article:published_time"\s+content=")[^"]*(")/i,
    `$1${publishedDate}T09:00:00Z$2`,
  );

  normalized = normalized.replace(
    /(<span[^>]*>\s*<i[^>]*fa-calendar[^>]*><\/i>\s*)[^<]*(<\/span>)/i,
    `$1${displayDate}$2`,
  );

  return normalized;
}

function synchronizeArticleSchemaCanonical(html, canonical) {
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

          entity["@id"] = `${canonical}#article`;
          entity.url = canonical;
          entity.mainEntityOfPage = { "@type": "WebPage", "@id": canonical };
          entity.isPartOf = { "@id": WEBSITE_ID };
          entity.author = Array.isArray(entity.author)
            ? entity.author.map(normalizeArticleAuthor)
            : normalizeArticleAuthor(entity.author);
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

export function extractPageMeta(rawHtml) {
  const title = readMetaContent(rawHtml, /<title>([\s\S]*?)<\/title>/i).replace(/\s+/g, " ");
  const description = readMetaContent(rawHtml, /<meta\s+name="description"\s+content="([^"]*)"/i);
  const keywords = readMetaContent(rawHtml, /<meta\s+name="keywords"\s+content="([^"]*)"/i);
  const author = readMetaContent(rawHtml, /<meta\s+name="author"\s+content="([^"]*)"/i);
  const canonical = readMetaContent(rawHtml, /<link\s+rel="canonical"\s+href="([^"]*)"/i);
  const schemaMatch = rawHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);

  const ogTitle = readMetaContent(rawHtml, /<meta\s+property="og:title"\s+content="([^"]*)"/i);
  const ogDescription = readMetaContent(rawHtml, /<meta\s+property="og:description"\s+content="([^"]*)"/i);
  const ogType = readMetaContent(rawHtml, /<meta\s+property="og:type"\s+content="([^"]*)"/i);
  const ogUrl = readMetaContent(rawHtml, /<meta\s+property="og:url"\s+content="([^"]*)"/i);
  const ogImage = readMetaContent(rawHtml, /<meta\s+property="og:image"\s+content="([^"]*)"/i);

  const twitterCard = readMetaContent(rawHtml, /<meta\s+name="twitter:card"\s+content="([^"]*)"/i);
  const twitterTitle = readMetaContent(rawHtml, /<meta\s+name="twitter:title"\s+content="([^"]*)"/i);
  const twitterDescription = readMetaContent(rawHtml, /<meta\s+name="twitter:description"\s+content="([^"]*)"/i);
  const twitterImage = readMetaContent(rawHtml, /<meta\s+name="twitter:image"\s+content="([^"]*)"/i);

  return {
    title,
    description,
    keywords,
    author,
    canonical,
    schema: schemaMatch?.[1]?.trim() ?? null,
    ogTitle,
    ogDescription,
    ogType,
    ogUrl,
    ogImage: normalizeImageUrl(ogImage),
    twitterCard,
    twitterTitle,
    twitterDescription,
    twitterImage: normalizeImageUrl(twitterImage),
  };
}

export function applyBlogPostMetaOverrides(relativePath, rawHtml) {
  const key = relativePath.replace(/\\/g, "/");
  const override = BLOG_POST_META_OVERRIDES[key];
  const canonical = blogPostCanonicalUrl(key);

  let html = synchronizeArticlePublishedDate(rawHtml);
  if (override?.title) {
    html = setTitle(html, override.title);
    html = setMetaContent(html, /<meta\s+property="og:title"\s+content="[^"]*"/i, override.title);
    html = setMetaContent(html, /<meta\s+name="twitter:title"\s+content="[^"]*"/i, override.title);
  }
  if (override?.description) {
    html = setMetaContent(html, /<meta\s+name="description"\s+content="[^"]*"/i, override.description);
    html = setMetaContent(
      html,
      /<meta\s+property="og:description"\s+content="[^"]*"/i,
      override.description,
    );
    html = setMetaContent(
      html,
      /<meta\s+name="twitter:description"\s+content="[^"]*"/i,
      override.description,
    );
  }

  html = setCanonical(html, canonical);
  html = setMetaContent(html, /<meta\s+property="og:url"\s+content="[^"]*"/i, canonical);
  html = synchronizeArticleSchemaCanonical(html, canonical);

  return html;
}

export function applyBlogIndexMetaOverrides(rawHtml) {
  let html = setTitle(rawHtml, BLOG_INDEX_META.title);
  html = setMetaContent(html, /<meta\s+name="description"\s+content="[^"]*"/i, BLOG_INDEX_META.description);
  html = setMetaContent(html, /<meta\s+property="og:title"\s+content="[^"]*"/i, BLOG_INDEX_META.title);
  html = setMetaContent(
    html,
    /<meta\s+property="og:description"\s+content="[^"]*"/i,
    BLOG_INDEX_META.description,
  );
  html = setMetaContent(html, /<meta\s+name="twitter:title"\s+content="[^"]*"/i, BLOG_INDEX_META.title);
  html = setMetaContent(
    html,
    /<meta\s+name="twitter:description"\s+content="[^"]*"/i,
    BLOG_INDEX_META.description,
  );
  html = setCanonical(html, BLOG_INDEX_META.canonical);
  html = setMetaContent(html, /<meta\s+property="og:url"\s+content="[^"]*"/i, BLOG_INDEX_META.canonical);
  return html;
}

export function getBlogIndexMetadata() {
  return {
    title: BLOG_INDEX_META.title,
    description: BLOG_INDEX_META.description,
    canonical: BLOG_INDEX_META.canonical,
    ogImage: DEFAULT_SOCIAL_IMAGE,
    ogImageWidth: 1733,
    ogImageHeight: 909,
    twitterImage: DEFAULT_SOCIAL_IMAGE,
  };
}

export function getBlogPostMetadata(relativePath, rawHtml) {
  const key = relativePath.replace(/\\/g, "/");
  const extracted = extractPageMeta(rawHtml);
  const override = BLOG_POST_META_OVERRIDES[key];
  const canonical = blogPostCanonicalUrl(key);

  return {
    title: override?.title ?? extracted.title,
    description: override?.description ?? extracted.description,
    canonical,
    keywords: extracted.keywords,
    author: extracted.author,
    schema: extracted.schema,
    ogTitle: override?.title ?? extracted.ogTitle ?? extracted.title,
    ogDescription: override?.description ?? extracted.ogDescription ?? extracted.description,
    ogType: extracted.ogType || "article",
    ogUrl: canonical,
    ogImage: extracted.ogImage,
    twitterCard: extracted.twitterCard,
    twitterTitle: override?.title ?? extracted.twitterTitle ?? extracted.title,
    twitterDescription:
      override?.description ?? extracted.twitterDescription ?? extracted.description,
    twitterImage: extracted.twitterImage,
  };
}

export function toNextMetadata(meta) {
  const ogImages = meta.ogImage
    ? [{
        url: meta.ogImage,
        ...(meta.ogImageWidth ? { width: meta.ogImageWidth } : {}),
        ...(meta.ogImageHeight ? { height: meta.ogImageHeight } : {}),
        alt: meta.ogTitle || meta.title,
      }]
    : undefined;
  const twitterImages = meta.twitterImage ? [meta.twitterImage] : undefined;

  return {
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords || undefined,
    authors: meta.author ? [{ name: meta.author }] : undefined,
    alternates: meta.canonical ? { canonical: meta.canonical } : undefined,
    openGraph: {
      title: meta.ogTitle || meta.title,
      description: meta.ogDescription || meta.description,
      type: meta.ogType || "website",
      url: meta.ogUrl || meta.canonical || undefined,
      images: ogImages,
    },
    twitter: {
      card: meta.twitterCard || "summary_large_image",
      title: meta.twitterTitle || meta.ogTitle || meta.title,
      description: meta.twitterDescription || meta.ogDescription || meta.description,
      images: twitterImages,
    },
  };
}
