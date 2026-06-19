import { notFound } from "next/navigation";
import PageHtml from "@/components/PageHtml";
import BlogIndexBoot from "@/components/BlogIndexBoot";
import { getBlogIndexContent } from "@/lib/blogContent";
import { getBlogIndexMetadata, toNextMetadata } from "@/lib/blogMetadata";

export async function generateMetadata() {
  return toNextMetadata(getBlogIndexMetadata());
}

export default async function BlogPage() {
  let content;
  try {
    content = getBlogIndexContent();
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
      <BlogIndexBoot />
    </>
  );
}
