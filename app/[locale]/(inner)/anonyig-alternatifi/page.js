import { notFound } from "next/navigation";
import AnonyigAlternativePage, { anonyigFaqs } from "@/components/AnonyigAlternativePage";
import { resolveLocale } from "@/lib/i18n/config";
import { SITE_ORIGIN } from "@/lib/seo";

const CANONICAL = `${SITE_ORIGIN}/tr/anonyig-alternatifi/`;
const TITLE = "AnonyIG Alternatifi 2026: Giriş Yapmadan Story İzleme";
const HEADLINE = "AnonyIG Alternatifi: Giriş Yapmadan Story İzleme";
const DESCRIPTION = "AnonyIG alternatifi mi arıyorsunuz? TheInstaViewer ile herkese açık Instagram story’lerini giriş yapmadan görüntüleme yollarını ve sınırlarını öğrenin.";
const IMAGE = `${SITE_ORIGIN}/assets/images/anonyig-alternatifi/anonyig-alternatifi-karsilastirma.webp`;

export const dynamic = "force-static";

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  if (locale !== "tr") {
    return { title: "Sayfa Bulunamadı", robots: { index: false, follow: false } };
  }

  return {
    title: TITLE,
    description: DESCRIPTION,
    robots: { index: true, follow: true },
    alternates: { canonical: CANONICAL },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      url: CANONICAL,
      siteName: "TheInstaViewer",
      locale: "tr_TR",
      type: "article",
      publishedTime: "2026-08-04",
      modifiedTime: "2026-08-04",
      authors: ["TheInstaViewer Editorial Team"],
      images: [{
        url: IMAGE,
        width: 1200,
        height: 630,
        alt: "AnonyIG alternatifi seçerken karşılaştırılan temel özellikler",
      }],
    },
    twitter: {
      card: "summary_large_image",
      title: TITLE,
      description: DESCRIPTION,
      images: [IMAGE],
    },
  };
}

function buildSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_ORIGIN}/#organization`,
        name: "TheInstaViewer",
        url: `${SITE_ORIGIN}/`,
      },
      {
        "@type": "Article",
        "@id": `${CANONICAL}#article`,
        url: CANONICAL,
        mainEntityOfPage: { "@type": "WebPage", "@id": CANONICAL },
        headline: HEADLINE,
        description: DESCRIPTION,
        inLanguage: "tr-TR",
        datePublished: "2026-08-04",
        dateModified: "2026-08-04",
        author: {
          "@type": "Organization",
          name: "TheInstaViewer Editorial Team",
          url: `${SITE_ORIGIN}/tr/about/`,
        },
        publisher: { "@id": `${SITE_ORIGIN}/#organization` },
        image: {
          "@type": "ImageObject",
          url: IMAGE,
          width: 1200,
          height: 630,
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${CANONICAL}#faq`,
        url: CANONICAL,
        inLanguage: "tr-TR",
        mainEntity: anonyigFaqs.map(([name, text]) => ({
          "@type": "Question",
          name,
          acceptedAnswer: { "@type": "Answer", text },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${CANONICAL}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: `${SITE_ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "Türkçe", item: `${SITE_ORIGIN}/tr/` },
          { "@type": "ListItem", position: 3, name: "AnonyIG Alternatifi", item: CANONICAL },
        ],
      },
    ],
  };
}

export default async function Page({ params }) {
  const locale = resolveLocale((await params).locale);
  if (locale !== "tr") notFound();
  return <AnonyigAlternativePage schema={buildSchema()} />;
}
