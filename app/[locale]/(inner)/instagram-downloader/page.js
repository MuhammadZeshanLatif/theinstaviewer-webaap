import DownloaderTool from "@/components/DownloaderTool";
import { resolveLocale } from "@/lib/i18n/getMessages";
import { getDownloaderContent } from "@/lib/downloaderContent";
import { localePageMetadata, pageCanonicalUrl } from "@/lib/seo";

function buildFaqSchema(canonical, content) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        "@id": `${canonical}#faq`,
        mainEntity: content.faqs.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
      {
        "@type": "HowTo",
        "@id": `${canonical}#howto`,
        name: content.howToHeading,
        step: content.steps.map(({ title, desc }) => ({
          "@type": "HowToStep",
          name: title,
          text: desc,
        })),
      },
    ],
  });
}

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const content = getDownloaderContent(locale);
  return localePageMetadata(locale, "instagram-downloader", {
    title: content.meta.title,
    description: content.meta.description,
  });
}

export default async function DownloaderPage({ params }) {
  const locale = resolveLocale((await params).locale);
  const canonical = pageCanonicalUrl(locale, "instagram-downloader");
  const content = getDownloaderContent(locale);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: buildFaqSchema(canonical, content) }}
      />
      <DownloaderTool content={content} />
    </>
  );
}
