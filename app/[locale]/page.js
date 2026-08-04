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
import { VI_META, VI_OG_IMAGE, VI_SCHEMAS } from "@/lib/viHome";
import s from "@/components/CheckInstaPage.module.css";

const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/assets/images/theinstaviewer-og-v2.webp`;

function buildLegacySchema(locale, canonical, legacy, seo) {
  try {
    const data = JSON.parse(legacy.schema);
    const graph = Array.isArray(data?.["@graph"]) ? data["@graph"] : [];
    const organizationId = `${SITE_ORIGIN}/#organization`;
    const websiteId = `${SITE_ORIGIN}/#website`;

    let organization = graph.find((entity) => entity["@type"] === "Organization");
    if (!organization) {
      organization = {
        "@type": "Organization",
        name: "TheInstaViewer",
        url: SITE_ORIGIN,
      };
      graph.unshift(organization);
    }
    organization["@id"] = organizationId;
    organization.url = SITE_ORIGIN;

    let website = graph.find((entity) => entity["@type"] === "WebSite");
    if (!website) {
      website = {
        "@type": "WebSite",
        name: "TheInstaViewer",
        url: SITE_ORIGIN,
      };
      graph.splice(1, 0, website);
    }
    website["@id"] = websiteId;
    website.url = SITE_ORIGIN;
    website.publisher = { "@id": organizationId };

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
      }
      if (entity["@type"] === "WebSite" && entity.potentialAction?.target) {
        entity.potentialAction.target = `${canonical}?username={search_term_string}`;
      }
      if (entity["@type"] === "ImageObject") {
        entity.publisher = { "@id": organizationId };
        entity.description = String(entity.description || "")
          .replace(
            "Millions trust TheInstaViewer for anonymous Instagram story viewing.",
            "Use TheInstaViewer to view publicly available Instagram stories without an Instagram login.",
          )
          .replace(
            "TheInstaViewer is the #1 platform to view Instagram stories anonymously.",
            "TheInstaViewer helps users view publicly available Instagram stories without an Instagram login.",
          );
      }
      if (entity["@type"] === "FAQPage") {
        if (locale === "tr") {
          entity.mainEntity = (entity.mainEntity || []).filter(
            (question) => !/anonyig/i.test(question.name || ""),
          );
        }
        for (const question of entity.mainEntity || []) {
          const answer = question.acceptedAnswer;
          if (/do not track or store any data/i.test(answer?.text || "")) {
            answer.text =
              "We do not require an Instagram login. Hosting, security, analytics, and advertising services may process limited technical and usage data as explained in our Privacy Policy.";
          }
        }
      }
      if (locale === "tr" && entity["@type"] === "WebPage") {
        entity.name = seo.title;
        entity.description = seo.description;
      }
    }

    return JSON.stringify(data);
  } catch {
    return legacy.schema;
  }
}

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const canonical = homeCanonicalUrl(locale);

  // Vietnamese ships its own supplied metadata (distinct OG copy + locale + image).
  if (locale === "vi") {
    return {
      title: VI_META.title,
      description: VI_META.description,
      robots: { index: true, follow: true },
      alternates: {
        canonical,
        languages: homeHreflangLanguages(),
      },
      openGraph: {
        title: VI_META.ogTitle,
        description: VI_META.ogDescription,
        url: canonical,
        siteName: "TheInstaViewer",
        locale: VI_META.ogLocale,
        images: [
          {
            url: VI_OG_IMAGE,
            width: 1733,
            height: 909,
            alt: VI_META.ogImageAlt,
          },
        ],
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: VI_META.ogTitle,
        description: VI_META.ogDescription,
        images: [VI_OG_IMAGE],
      },
    };
  }

  const seo = getLegacyHomeSeo(locale);
  const legacy = getHomepageContent(locale);
  const image = DEFAULT_OG_IMAGE;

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
      siteName: "TheInstaViewer",
      images: [
          {
            url: image,
            width: 1733,
            height: 909,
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

const NEW_DESIGN_LOCALES = new Set(["en", "de", "es", "pt-BR", "it", "tr", "fr", "vi"]);

export default async function HomePage({ params }) {
  const locale = resolveLocale((await params).locale);
  const canonical = homeCanonicalUrl(locale);

  // Vietnamese emits its own supplied JSON-LD (WebPage + SoftwareApplication,
  // FAQPage, BreadcrumbList) rather than the mutated legacy schema.
  let schemaScript;
  let legacy = null;
  if (locale === "vi") {
    schemaScript = VI_SCHEMAS.map((graph, i) => (
      <script
        key={i}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
      />
    ));
  } else {
    const seo = getLegacyHomeSeo(locale);
    legacy = getHomepageContent(locale);
    const schema = buildLegacySchema(locale, canonical, legacy, seo);
    schemaScript = schema ? (
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: schema }}
      />
    ) : null;
  }

  // English, German, Spanish, Brazilian Portuguese, Italian, Turkish, French, and Vietnamese use the new design.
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
