import HomeClientBoot from "@/components/HomeClientBoot";
import HomeViewerWrapper from "@/components/HomeViewerWrapper";
import PageHtml from "@/components/PageHtml";
import { resolveLocale } from "@/lib/i18n/config";
import { getHomepageContent } from "@/lib/localeHome";
import { getLegacyHomeMeta } from "@/lib/localeMeta";
import { homeCanonicalUrl, homeHreflangLanguages, SITE_ORIGIN } from "@/lib/seo";

const OG_IMAGE = `${SITE_ORIGIN}/assets/images/TheInstaViewer-logo.webp`;

const EN_HOME_META = {
  title: "Instagram Story Viewer & Downloader | TheInstaViewer",
  description:
    "Watch and download Instagram stories anonymously — free, no login, no sign-up. Fast, private story viewer with downloads for photos, reels & posts.",
  ogDescription: "Watch and download Instagram stories anonymously, for free. No login required.",
};

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const { schema } = getHomepageContent(locale);
  const canonical = locale === "en" ? `${SITE_ORIGIN}/` : homeCanonicalUrl(locale);

  const legacyMeta = locale === "en" ? null : getLegacyHomeMeta(locale);
  const title = locale === "en" ? EN_HOME_META.title : legacyMeta?.title ?? EN_HOME_META.title;
  const description =
    locale === "en" ? EN_HOME_META.description : legacyMeta?.description ?? EN_HOME_META.description;
  const ogDescription = locale === "en" ? EN_HOME_META.ogDescription : description;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: homeHreflangLanguages(),
    },
    openGraph: {
      title,
      description: ogDescription,
      url: canonical,
      siteName: "TheInstaViewer",
      images: [
        {
          url: OG_IMAGE,
          width: 1200,
          height: 630,
          alt: "TheInstaViewer – Instagram Story Viewer",
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: ogDescription,
      images: [OG_IMAGE],
    },
    other: schema ? { "script:ld+json": schema } : undefined,
  };
}

export default async function HomePage({ params }) {
  const locale = resolveLocale((await params).locale);
  const { aboveHtml, belowHtml, overlaysHtml } = getHomepageContent(locale);

  // Render all legacy HTML as ONE component so no React siblings are
  // interrupted by a null node, which was shifting the tree and causing
  // the persistent hydration mismatch.
  const fullHtml = `${aboveHtml}\n${belowHtml}\n${overlaysHtml}`;

  return (
    <>
      <PageHtml html={fullHtml} />
      <HomeViewerWrapper />
      <HomeClientBoot />
    </>
  );
}
