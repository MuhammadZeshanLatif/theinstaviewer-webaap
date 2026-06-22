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
  const legacy = locale === "tr" ? getHomepageContent(locale) : null;
  const content = getHomePageContent(locale);
  const canonical = homeCanonicalUrl(locale);
  const title = legacy?.metadata?.title || content.meta.title;
  const description = legacy?.metadata?.description || content.meta.description;
  const socialTitle = legacy?.metadata?.ogTitle || title;
  const socialDescription = legacy?.metadata?.ogDescription || description;
  const socialImage = legacy?.metadata?.ogImage || OG_IMAGE;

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
      title: socialTitle,
      description: socialDescription,
      url: canonical,
      siteName: legacy?.metadata?.siteName || (locale === "tr" ? "AnonyIG" : "TheInstaViewer"),
      images: [
        {
          url: socialImage,
          width: 1200,
          height: 630,
          alt: legacy ? "AnonyIG" : content.hero.title,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: legacy?.metadata?.twitterTitle || socialTitle,
      description: legacy?.metadata?.twitterDescription || socialDescription,
      images: [legacy?.metadata?.twitterImage || socialImage],
    },
  };
}

export default async function HomePage({ params }) {
  const locale = resolveLocale((await params).locale);
  const legacy = getHomepageContent(locale);

  if (locale === "tr") {
    return (
      <>
        {legacy.schema ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: legacy.schema }}
          />
        ) : null}
        <PageHtml html={legacy.aboveHtml} />
        <section id="resultsSection" hidden aria-live="polite" />
        <HomeViewerWrapper />
        <PageHtml html={legacy.belowHtml} />
        <PageHtml html={legacy.overlaysHtml} />
        <HomeClientBoot />
      </>
    );
  }

  const content = getHomePageContent(locale);
  const canonical = homeCanonicalUrl(locale);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: buildHomeSchema(locale, canonical, content) }}
      />
      <HomeSeoPage content={content} />
      <HomeViewerWrapper />
      <PageHtml html={legacy.overlaysHtml} />
      <HomeClientBoot />
    </>
  );
}
