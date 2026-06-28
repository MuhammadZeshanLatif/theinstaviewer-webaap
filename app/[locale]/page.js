import HomeClientBoot from "@/components/HomeClientBoot";
import HomeViewerWrapper from "@/components/HomeViewerWrapper";
import PageHtml from "@/components/PageHtml";
import { getNewDesignHtml } from "@/components/newDesignHtml";
import { getLegacyHomeSeo } from "@/lib/legacyHomeSeo";
import { resolveLocale } from "@/lib/i18n/config";
import { getHomepageContent } from "@/lib/localeHome";
import {
  homeCanonicalUrl,
  homeHreflangLanguages,
  SITE_ORIGIN,
} from "@/lib/seo";
import s from "@/components/CheckInstaPage.module.css";

const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/assets/images/og-images.webp`;

function buildLegacySchema(locale, canonical, legacy, seo) {
  try {
    const data = JSON.parse(legacy.schema);
    const graph = Array.isArray(data?.["@graph"]) ? data["@graph"] : [];

    for (const entity of graph) {
      entity.inLanguage = locale;

      if (entity["@type"] === "HowTo") {
        entity["@id"] = `${canonical}#howto`;
      }
      if (entity["@type"] === "FAQPage") {
        entity["@id"] = `${canonical}#faq`;
      }
      if (entity["@type"] === "WebPage") {
        entity["@id"] = `${canonical}#webpage`;
        entity.url = canonical;
      }
      if (entity["@type"] === "BreadcrumbList") {
        entity["@id"] = `${canonical}#breadcrumb`;
        for (const item of entity.itemListElement || []) {
          if (item.position > 1 && item.item) {
            item.item = canonical;
          }
        }
      }
      if (entity["@type"] === "WebApplication") {
        entity["@id"] = `${canonical}#app`;
        entity.url = canonical;
        entity.description = seo.description;
      }
      if (entity["@type"] === "WebSite" && entity.potentialAction?.target) {
        entity.potentialAction.target = `${canonical}?username={search_term_string}`;
      }
    }

    return JSON.stringify(data);
  } catch {
    return legacy.schema;
  }
}

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const seo = getLegacyHomeSeo(locale);
  const legacy = getHomepageContent(locale);
  const canonical = homeCanonicalUrl(locale);
  const image = legacy.metadata.ogImage || DEFAULT_OG_IMAGE;

  return {
    title: seo.title,
    description: seo.description,
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical,
      languages: homeHreflangLanguages(),
    },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url: canonical,
      siteName: locale === "tr" ? "AnonyIG" : "TheInstaViewer",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: seo.title,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [image],
    },
  };
}

const NEW_DESIGN_LOCALES = new Set(["en", "de", "es", "pt-BR"]);

export default async function HomePage({ params }) {
  const locale = resolveLocale((await params).locale);
  const seo = getLegacyHomeSeo(locale);
  const canonical = homeCanonicalUrl(locale);
  const legacy = getHomepageContent(locale);
  const schema = buildLegacySchema(locale, canonical, legacy, seo);

  const schemaScript = schema ? (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: schema }}
    />
  ) : null;

  // English, German, Spanish, and Brazilian Portuguese home use the new
  // TheInstaViewer design (en also powers /check-insta-page preview); other
  // locales keep their localized legacy body.
  if (NEW_DESIGN_LOCALES.has(locale)) {
    return (
      <>
        {schemaScript}
        <div className={s.page}>
          <PageHtml html={getNewDesignHtml(s, locale)} />
          <HomeViewerWrapper />
        </div>
        <HomeClientBoot locale={locale} />
      </>
    );
  }

  return (
    <>
      {schemaScript}
      <PageHtml html={legacy.aboveHtml} />
      <section id="resultsSection" hidden aria-live="polite" />
      <HomeViewerWrapper />
      <PageHtml html={legacy.belowHtml} />
      <PageHtml html={legacy.overlaysHtml} />
      <HomeClientBoot locale={locale} />
    </>
  );
}
