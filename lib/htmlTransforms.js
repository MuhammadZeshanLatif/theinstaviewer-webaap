import { stripNonGoogleAds } from "./stripNonGoogleAds";

const INLINE_ADSENSE_PUSH =
  /<script[^>]*>\s*\(\s*adsbygoogle\s*=\s*window\.adsbygoogle[\s\S]*?<\/script>/gi;

export function removeInlineAdsensePush(html) {
  return html.replace(INLINE_ADSENSE_PUSH, "");
}

export function normalizeHomeHtml(rawHtml) {
  return normalizeHtml(rawHtml, "en");
}

export function normalizeHtml(rawHtml, locale) {
  const prefix = `/${locale}`;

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
    .replaceAll(' href="index.html"', ` href="${prefix}"`)
    .replaceAll(" href='index.html'", ` href='${prefix}'`)
    .replaceAll(' href="about.html"', ` href="${prefix}/about"`)
    .replaceAll(" href='about.html'", ` href='${prefix}/about'`)
    .replaceAll(' href="contact.html"', ` href="${prefix}/contact"`)
    .replaceAll(" href='contact.html'", ` href='${prefix}/contact'`)
    .replaceAll(' href="./blog/"', ' href="/blog"')
    .replaceAll(' href="./blog"', ' href="/blog"')
    .replaceAll(' href="../blog/"', ' href="/blog"')
    .replaceAll(' href="../blog"', ' href="/blog"')
    .replaceAll(' href="./blogs/"', ` href="${prefix}/blog"`)
    .replaceAll(' href="./blogs"', ` href="${prefix}/blog"`);

  const localePaths = {
    en: "/en",
    es: "/es",
    fr: "/fr",
    de: "/de",
    it: "/it",
    ar: "/ar",
    tr: "/tr",
    vi: "/vi",
    pt: "/pt",
    ko: "/ko",
  };

  for (const [code, localePath] of Object.entries(localePaths)) {
    html = html
      .replaceAll(`href="./${code}/"`, `href="${localePath}"`)
      .replaceAll(`href="../${code}/"`, `href="${localePath}"`)
      .replaceAll(`href="./${code}"`, `href="${localePath}"`)
      .replaceAll(`href="../${code}"`, `href="${localePath}"`)
      .replaceAll(`href="./pt-BR/"`, `href="/pt"`)
      .replaceAll(`href="../pt-BR/"`, `href="/pt"`)
      .replaceAll(`href="./pt-BR"`, `href="/pt"`)
      .replaceAll(`href="../pt-BR"`, `href="/pt"`);
  }

  html = html
    .replaceAll('href="../index.html"', 'href="/en"')
    .replaceAll('href="./index.html"', `href="${prefix}"`)
    .replaceAll('href="../about.html"', `href="${prefix}/about"`)
    .replaceAll('href="../contact.html"', `href="${prefix}/contact"`);

  // English dropdown link is often href="#" on the EN homepage
  html = html.replace(/(<a\s[^>]*?)href="#"([^>]*data-lang="en"[^>]*>)/gi, '$1href="/en"$2');
  html = html.replace(/(<a\s[^>]*data-lang="en"[^>]*?)href="#"([^>]*>)/gi, '$1href="/en"$2');

  return removeInlineAdsensePush(stripNonGoogleAds(html));
}

/** Normalize static blog HTML paths for Next.js /blog routes */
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
    .replaceAll('href="../../index.html"', 'href="/en"')
    .replaceAll('href="../index.html"', 'href="/en"')
    .replaceAll('href="../../about.html"', 'href="/en/about"')
    .replaceAll('href="../../contact.html"', 'href="/en/contact"')
    .replaceAll('href="../../privacy.html"', 'href="/en/privacy-policy"')
    .replaceAll('href="../../terms.html"', 'href="/en/terms"')
    .replaceAll('href="../about.html"', 'href="/en/about"')
    .replaceAll('href="../contact.html"', 'href="/en/contact"')
    .replaceAll('href="../privacy.html"', 'href="/en/privacy-policy"')
    .replaceAll('href="../terms.html"', 'href="/en/terms"')
    .replaceAll('href="index.html"', 'href="/blog"')
    .replaceAll('href="../index.html"', 'href="/blog"');

  html = html.replace(/href="\.\/([^"]+)"/g, 'href="/blog/$1"');
  html = html.replace(/href="\.\.\/([^"]+\.html)"/g, 'href="/blog/$1"');

  return removeInlineAdsensePush(stripNonGoogleAds(html));
}
