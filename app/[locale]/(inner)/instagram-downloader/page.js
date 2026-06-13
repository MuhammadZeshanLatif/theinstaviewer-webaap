import DownloaderTool from "@/components/DownloaderTool";
import { getMessages, resolveLocale } from "@/lib/i18n/getMessages";
import { pageCanonicalUrl, pageHreflangLanguages } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const messages = getMessages(locale);
  return {
    title: messages.pages.downloader.title,
    description: messages.pages.downloader.description,
    alternates: {
      canonical: pageCanonicalUrl(locale, "instagram-downloader"),
      languages: pageHreflangLanguages("instagram-downloader"),
    },
  };
}

export default function DownloaderPage() {
  return <DownloaderTool />;
}
