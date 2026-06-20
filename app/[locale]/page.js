import HomeClientBoot from "@/components/HomeClientBoot";
import HomeSeoPage from "@/components/HomeSeoPage";
import HomeViewerWrapper from "@/components/HomeViewerWrapper";
import PageHtml from "@/components/PageHtml";
import { resolveLocale } from "@/lib/i18n/config";
import { getHomePageContent } from "@/lib/homePageContent";
import { getHomepageContent } from "@/lib/localeHome";
import { homeCanonicalUrl, homeHreflangLanguages, SITE_ORIGIN } from "@/lib/seo";

const OG_IMAGE = `${SITE_ORIGIN}/assets/images/TheInstaViewer-logo.webp`;

function buildHomeSchema(locale, canonical, content) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_ORIGIN}/#website`,
        url: SITE_ORIGIN,
        name: "TheInstaViewer",
        inLanguage: locale,
      },
      {
        "@type": "WebApplication",
        "@id": `${canonical}#app`,
        name: content.hero.title,
        url: canonical,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        inLanguage: locale,
        description: content.meta.description,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "HowTo",
        "@id": `${canonical}#howto`,
        name: content.howHeading,
        inLanguage: locale,
        step: content.steps.map(([name, text]) => ({
          "@type": "HowToStep",
          name,
          text,
        })),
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
  const content = getHomePageContent(locale);
  const canonical = homeCanonicalUrl(locale);
  const { title, description } = content.meta;

  return {
    title,
    description,
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical,
      languages: homeHreflangLanguages(),
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "TheInstaViewer",
      images: [
        {
          url: OG_IMAGE,
          width: 1200,
          height: 630,
          alt: content.hero.title,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE],
    },
  };
}

export default async function HomePage({ params }) {
  const locale = resolveLocale((await params).locale);
  const content = getHomePageContent(locale);
  const canonical = homeCanonicalUrl(locale);
  const { overlaysHtml } = getHomepageContent(locale);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: buildHomeSchema(locale, canonical, content) }}
      />
      <HomeSeoPage content={content} />
      <HomeViewerWrapper />
      <PageHtml html={overlaysHtml} />
      <HomeClientBoot />
    </>
  );
}
