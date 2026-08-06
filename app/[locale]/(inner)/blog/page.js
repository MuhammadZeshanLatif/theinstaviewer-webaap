import { notFound } from "next/navigation";
import PageHtml from "@/components/PageHtml";
import BlogIndexBoot from "@/components/BlogIndexBoot";
import { getBlogIndexContent } from "@/lib/blogContent";
import { getBlogIndexMetadata, toNextMetadata } from "@/lib/blogMetadata";
import { resolveLocale } from "@/lib/i18n/config";
import { pageCanonicalUrl, pageHreflangLanguages } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const meta = toNextMetadata(getBlogIndexMetadata());
  const canonical = pageCanonicalUrl(locale, "blog");
  // Each locale's blog index self-canonicalises with a reciprocal hreflang cluster.
  meta.alternates = {
    canonical,
    languages: pageHreflangLanguages("blog"),
  };
  meta.openGraph.url = canonical;
  return meta;
}

export default async function BlogPage({ params }) {
  const locale = resolveLocale((await params).locale);
  let content;
  try {
    content = getBlogIndexContent();
  } catch {
    notFound();
  }

  const { html, inlineStyle, meta } = content;

  // Blog articles are canonical static files at /blog/<category>/<post>.html (see
  // blogPostPublicPath + sitemap). Do NOT rewrite these to /{locale}/blog/… — Next's
  // static export creates same-named chunk directories there that Apache 404/500s.
  return (
    <>
      {inlineStyle ? <style dangerouslySetInnerHTML={{ __html: inlineStyle }} /> : null}
      {meta.schema ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: meta.schema }} />
      ) : null}
      <PageHtml html={html} />
      <BlogIndexBoot />
    </>
  );
}
