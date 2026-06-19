import { notFound } from "next/navigation";
import PageHtml from "@/components/PageHtml";
import { getBlogPostContent, getRawBlogHtml, listBlogPostSlugs } from "@/lib/blogContent";
import { getBlogPostMetadata, toNextMetadata } from "@/lib/blogMetadata";
import { resolveLocale } from "@/lib/i18n/config";
import { localePath } from "@/lib/i18n/routing";

export function generateStaticParams() {
  return listBlogPostSlugs().map((parts) => ({ slug: parts }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const relativePath = slug.join("/");
  try {
    const rawHtml = getRawBlogHtml(slug);
    const meta = getBlogPostMetadata(relativePath, rawHtml);
    return toNextMetadata(meta);
  } catch {
    return { title: "Post Not Found" };
  }
}

export default async function BlogPostPage({ params }) {
  const { slug, locale: localeParam } = await params;
  const locale = resolveLocale(localeParam);

  let content;
  try {
    content = getBlogPostContent(slug);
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
    </>
  );
}
