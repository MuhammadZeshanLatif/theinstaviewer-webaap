const SITE = "https://theinstaviewer.com";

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

export function toNextMetadata(meta) {
  const ogImages = meta.ogImage ? [{ url: meta.ogImage }] : undefined;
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
