import PageHtml from "@/components/PageHtml";
import { getBlogIndexContent } from "@/lib/blogContent";
import { toNextMetadata, getBlogIndexMetadata } from "@/lib/blogMetadata";
import { localeBlogLocales, resolveLocale } from "@/lib/i18n/config";
import { pageCanonicalUrl, pageHreflangLanguages } from "@/lib/seo";

export async function generateStaticParams() {
  return localeBlogLocales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const blogMeta = getBlogIndexMetadata();

  return {
    ...toNextMetadata({
      ...blogMeta,
      ogTitle: blogMeta.title,
      ogDescription: blogMeta.description,
      ogType: "website",
      ogUrl: pageCanonicalUrl(locale, "blogs"),
    }),
    alternates: {
      canonical: pageCanonicalUrl(locale, "blogs"),
      languages: pageHreflangLanguages("blogs"),
    },
  };
}

export default async function LocaleBlogsPage() {
  const { html, inlineStyle } = getBlogIndexContent();

  return (
    <>
      {inlineStyle ? <style dangerouslySetInnerHTML={{ __html: inlineStyle }} /> : null}
      <PageHtml html={html} />
    </>
  );
}
