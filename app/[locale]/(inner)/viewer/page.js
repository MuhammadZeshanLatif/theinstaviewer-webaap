import InstagramViewer from "@/components/InstagramViewer";
import { resolveLocale } from "@/lib/i18n/getMessages";
import { getViewerContent } from "@/lib/viewerContent";
import { localePageMetadata, pageCanonicalUrl } from "@/lib/seo";

function buildViewerSchema(locale, canonical, content) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${canonical}#app`,
        name: content.hero.title,
        url: canonical,
        inLanguage: locale,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        description: content.meta.description,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "HowTo",
        "@id": `${canonical}#howto`,
        name: content.howHeading,
        inLanguage: locale,
        step: content.steps.map(([name, text]) => ({ "@type": "HowToStep", name, text })),
      },
      {
        "@type": "FAQPage",
        "@id": `${canonical}#faq`,
        inLanguage: locale,
        mainEntity: content.faqs.map(([name, text]) => ({
          "@type": "Question",
          name,
          acceptedAnswer: { "@type": "Answer", text },
        })),
      },
    ],
  });
}

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const content = getViewerContent(locale);
  return localePageMetadata(locale, "viewer", {
    title: content.meta.title,
    description: content.meta.description,
  });
}

export default async function ViewerPage({ params }) {
  const locale = resolveLocale((await params).locale);
  const content = getViewerContent(locale);
  const canonical = pageCanonicalUrl(locale, "viewer");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: buildViewerSchema(locale, canonical, content) }} />
      <InstagramViewer content={content} />
    </>
  );
}
