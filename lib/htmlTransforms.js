import { stripNonGoogleAds } from "./stripNonGoogleAds";
import { locales } from "./i18n/config";
import { localePath } from "@/lib/i18n/routing";

const INLINE_ADSENSE_PUSH =
  /<script[^>]*>\s*\(\s*adsbygoogle\s*=\s*window\.adsbygoogle[\s\S]*?<\/script>/gi;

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

function normalizeLegacyBlogLinks(html) {
  let normalized = html;
  for (const [legacy, canonical] of LEGACY_BLOG_LINKS) {
    normalized = normalized.replaceAll(legacy, canonical);
  }
  return normalized;
}

export function removeInlineAdsensePush(html) {
  return html.replace(INLINE_ADSENSE_PUSH, "");
}

export function normalizeHomeHtml(rawHtml) {
  return normalizeHtml(rawHtml, "en");
}

export function normalizeHtml(rawHtml, locale) {
  const home = localePath(locale);
  const blogs = localePath(locale, "blogs");

  let html = rawHtml
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replaceAll(' src="./assets/', ' src="/assets/')
    .replaceAll(" src='./assets/", " src='/assets/")
    .replaceAll(' href="./assets/', ' href="/assets/')
    .replaceAll(" href='./assets/", " href='/assets/")
    .replaceAll(' src="../assets/', ' src="/assets/')
    .replaceAll(" src='../assets/", " src='/assets/")
    .replaceAll(' href="../assets/', ' href="/assets/')
    .replaceAll(" href='../assets/", " href='/assets/")
    .replaceAll(' src="assets/', ' src="/assets/')
    .replaceAll(" src='assets/", " src='/assets/")
    .replaceAll(' href="assets/', ' href="/assets/')
    .replaceAll(" href='assets/", " href='/assets/")
    .replaceAll(' href="index.html"', ` href="${home}"`)
    .replaceAll(" href='index.html'", ` href='${home}'`)
    .replaceAll(' href="about.html"', ` href="${localePath(locale, "about")}"`)
    .replaceAll(" href='about.html'", ` href='${localePath(locale, "about")}'`)
    .replaceAll(' href="contact.html"', ` href="${localePath(locale, "contact")}"`)
    .replaceAll(" href='contact.html'", ` href='${localePath(locale, "contact")}'`)
    .replaceAll(' href="./blog/"', ' href="/blog/"')
    .replaceAll(' href="./blog"', ' href="/blog/"')
    .replaceAll(' href="../blog/"', ' href="/blog/"')
    .replaceAll(' href="../blog"', ' href="/blog/"')
    .replaceAll(' href="privacy.html"', ` href="${localePath(locale, "privacy-policy")}"`)
    .replaceAll(" href='privacy.html'", ` href='${localePath(locale, "privacy-policy")}'`)
    .replaceAll(' href="terms.html"', ` href="${localePath(locale, "terms")}"`)
    .replaceAll(" href='terms.html'", ` href='${localePath(locale, "terms")}'`)
    .replaceAll(' href="./blogs/"', ` href="${blogs}"`)
    .replaceAll(' href="./blogs"', ` href="${blogs}"`)
    .replaceAll(' href="../blogs/"', ` href="${blogs}"`)
    .replaceAll(' href="../blogs"', ` href="${blogs}"`);

  for (const code of locales) {
    const path = localePath(code);
    html = html
      .replaceAll(`href="./${code}/"`, `href="${path}"`)
      .replaceAll(`href="../${code}/"`, `href="${path}"`)
      .replaceAll(`href="./${code}"`, `href="${path}"`)
      .replaceAll(`href="../${code}"`, `href="${path}"`);
  }

  // Legacy folder name for Portuguese
  const ptBrPath = localePath("pt-BR");
  html = html
    .replaceAll(`href="./pt-BR/"`, `href="${ptBrPath}"`)
    .replaceAll(`href="../pt-BR/"`, `href="${ptBrPath}"`)
    .replaceAll(`href="./pt-BR"`, `href="${ptBrPath}"`)
    .replaceAll(`href="../pt-BR"`, `href="${ptBrPath}"`)
    .replaceAll(`href="./pt/"`, `href="${ptBrPath}"`)
    .replaceAll(`href="../pt/"`, `href="${ptBrPath}"`);

  html = html
    .replaceAll('href="../index.html"', `href="${localePath("en")}"`)
    .replaceAll('href="./index.html"', ` href="${home}"`)
    .replaceAll('href="../about.html"', ` href="${localePath(locale, "about")}"`)
    .replaceAll('href="../contact.html"', ` href="${localePath(locale, "contact")}"`);

  html = html.replace(/(<a\s[^>]*?)href="#"([^>]*data-lang="en"[^>]*>)/gi, `$1href="${localePath("en")}"$2`);
  html = html.replace(/(<a\s[^>]*data-lang="en"[^>]*?)href="#"([^>]*>)/gi, `$1href="${localePath("en")}"$2`);

  html = html.replace(/ href="\.\/blog\/([^"]+\.html)"/g, ' href="/blog/$1"');
  html = html.replace(/ href="\.\.\/blog\/([^"]+\.html)"/g, ' href="/blog/$1"');
  html = html.replace(/ href="blog\/([^"]+\.html)"/g, ' href="/blog/$1"');

  return normalizeLegacyBlogLinks(removeInlineAdsensePush(stripNonGoogleAds(html)));
}

/** Normalize static blog HTML paths — keep .html article URLs intact. */
export function normalizeBlogHtml(rawHtml) {
  let html = rawHtml
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replaceAll(' src="../../assets/', ' src="/assets/')
    .replaceAll(" src='../../assets/", " src='/assets/")
    .replaceAll(' href="../../assets/', ' href="/assets/')
    .replaceAll(" href='../../assets/", " href='/assets/")
    .replaceAll(' src="../assets/', ' src="/assets/')
    .replaceAll(" src='../assets/", " src='/assets/")
    .replaceAll(' href="../assets/', ' href="/assets/')
    .replaceAll(" href='../assets/", " href='/assets/")
    .replaceAll(' src="./assets/', ' src="/assets/')
    .replaceAll(' href="./assets/', ' href="/assets/')
    .replaceAll('href="../../index.html"', `href="${localePath("en")}"`)
    .replaceAll('href="../index.html"', `href="${localePath("en")}"`)
    .replaceAll('href="../../about.html"', `href="${localePath("en", "about")}"`)
    .replaceAll('href="../../contact.html"', `href="${localePath("en", "contact")}"`)
    .replaceAll('href="../../privacy.html"', `href="${localePath("en", "privacy-policy")}"`)
    .replaceAll('href="../../terms.html"', `href="${localePath("en", "terms")}"`)
    .replaceAll('href="../about.html"', `href="${localePath("en", "about")}"`)
    .replaceAll('href="../contact.html"', `href="${localePath("en", "contact")}"`)
    .replaceAll('href="../privacy.html"', `href="${localePath("en", "privacy-policy")}"`)
    .replaceAll('href="../terms.html"', `href="${localePath("en", "terms")}"`)
    .replaceAll('href="index.html"', 'href="/en/blog/"')
    .replaceAll('href="../index.html"', 'href="/en/blog/"');

  html = html.replace(/href="\.\/([^"]+\.html)"/g, 'href="/blog/$1"');
  html = html.replace(/href="\.\/([^"]+)"/g, (match, p1) =>
    p1.endsWith(".html") ? `href="/blog/${p1}"` : match,
  );
  html = html.replace(/href="\.\.\/([^"]+\.html)"/g, 'href="/blog/$1"');

  return normalizeLegacyBlogLinks(removeInlineAdsensePush(stripNonGoogleAds(html)));
}

/** Normalize a full standalone blog article HTML page for static export. */
export function normalizeBlogArticlePage(rawHtml) {
  let html = rawHtml
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replaceAll(' src="../../assets/', ' src="/assets/')
    .replaceAll(" src='../../assets/", " src='/assets/")
    .replaceAll(' href="../../assets/', ' href="/assets/')
    .replaceAll(" href='../../assets/", " href='/assets/")
    .replaceAll(' href="../../favicon.ico"', ' href="/favicon.ico"')
    .replaceAll(" href='../../favicon.ico'", " href='/favicon.ico'")
    .replaceAll('href="../../index.html"', `href="${localePath("en")}"`)
    .replaceAll('href="../index.html"', 'href="/en/blog/"')
    .replaceAll('href="index.html"', 'href="/en/blog/"');

  for (const code of locales) {
    const path = localePath(code);
    html = html
      .replaceAll(`href="../../${code}/"`, `href="${path}"`)
      .replaceAll(`href="../${code}/"`, `href="${path}"`);
  }

  html = html.replace(/href="\.\/([^"]+\.html)"/g, 'href="/blog/$1"');
  html = html.replace(/href="\.\.\/([^"]+\.html)"/g, 'href="/blog/$1"');

  return normalizeLegacyBlogLinks(removeInlineAdsensePush(stripNonGoogleAds(html)));
}
