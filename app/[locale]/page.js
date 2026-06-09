import HomeClientBoot from "@/components/HomeClientBoot";
import HomeViewerWrapper from "@/components/HomeViewerWrapper";
import PageHtml from "@/components/PageHtml";
import { resolveLocale } from "@/lib/i18n/config";
import { getHomepageContent } from "@/lib/localeHome";
import { homeCanonicalUrl, homeHreflangLanguages, SITE_ORIGIN } from "@/lib/seo";

const OG_IMAGE = `${SITE_ORIGIN}/assets/images/TheInstaViewer-logo.webp`;

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const { schema } = getHomepageContent(locale);
  const canonical = homeCanonicalUrl(locale);

  return {
    title: "Instagram Story Viewer & Downloader | TheInstaViewer",
    description:
      "Free Watch Instagram stories as an unknown, download stories and posts for free, and browse without sign up. A fast story viewer just like anonyIG.",
    alternates: {
      canonical,
      languages: homeHreflangLanguages(),
    },
    openGraph: {
      title: "Instagram Story Viewer & Downloader | TheInstaViewer",
      description:
        "Watch and download Instagram stories anonymously, for free. No login required.",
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
      title: "Instagram Story Viewer & Downloader | TheInstaViewer",
      description:
        "Watch and download Instagram stories anonymously, for free. No login required.",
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
