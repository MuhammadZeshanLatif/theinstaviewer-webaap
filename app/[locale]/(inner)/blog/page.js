import { notFound } from "next/navigation";
import PageHtml from "@/components/PageHtml";
import BlogIndexBoot from "@/components/BlogIndexBoot";
import { getBlogIndexContent } from "@/lib/blogContent";
import { getBlogIndexMetadata, toNextMetadata } from "@/lib/blogMetadata";
import { resolveLocale } from "@/lib/i18n/config";
import { localePath } from "@/lib/i18n/routing";
import { pageCanonicalUrl, pageHreflangLanguages } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const meta = toNextMetadata(getBlogIndexMetadata());
  // Each locale's blog index self-canonicalises with a reciprocal hreflang cluster.
  meta.alternates = {
    canonical: pageCanonicalUrl(locale, "blog"),
    languages: pageHreflangLanguages("blog"),
  };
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

  const blogBase = localePath(locale, "blog");
  const localizedHtml = html.replace(/href="\/blog\//g, `href="${blogBase}`);

  return (
    <>
      {inlineStyle ? <style dangerouslySetInnerHTML={{ __html: inlineStyle }} /> : null}
      {meta.schema ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: meta.schema }} />
      ) : null}
      <PageHtml html={localizedHtml} />
      <BlogIndexBoot />
    </>
  );
}
