import HomeClientBoot from "@/components/HomeClientBoot";
import HomeViewerWrapper from "@/components/HomeViewerWrapper";
import PageHtml from "@/components/PageHtml";
import { resolveLocale } from "@/lib/i18n/config";
import { getHomepageContent } from "@/lib/localeHome";

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const { schema } = getHomepageContent(locale);

  return {
    title: "TheInstaViewer – Anonymous Instagram Story Viewer | Watch & Download Stories Free",
    description:
      "View & download Instagram stories anonymously without login. 100% free, fast, secure no trace left!",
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
