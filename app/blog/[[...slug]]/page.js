import { notFound } from "next/navigation";
import PageHtml from "@/components/PageHtml";
import { getBlogIndexContent, getBlogPostContent, listBlogPostSlugs } from "@/lib/blogContent";
import { toNextMetadata } from "@/lib/blogMetadata";

export function generateStaticParams() {
  const posts = listBlogPostSlugs().map((slug) => ({ slug }));
  return [{ slug: [] }, ...posts];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const isIndex = !slug || slug.length === 0;

  try {
    const { meta } = isIndex ? getBlogIndexContent() : getBlogPostContent(slug);
    return toNextMetadata(meta);
  } catch {
    return {};
  }
}

export default async function BlogPage({ params }) {
  const { slug } = await params;
  const isIndex = !slug || slug.length === 0;

  let content;
  try {
    content = isIndex ? getBlogIndexContent() : getBlogPostContent(slug);
  } catch {
    notFound();
  }

  const { html, inlineStyle, meta } = content;

  return (
    <>
      {inlineStyle ? <style dangerouslySetInnerHTML={{ __html: inlineStyle }} /> : null}
      {meta.schema ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: meta.schema }} />
      ) : null}
      <PageHtml html={html} />
    </>
  );
}
