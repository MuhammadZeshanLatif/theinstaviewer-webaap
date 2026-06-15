import DownloaderTool from "@/components/DownloaderTool";
import { getMessages, resolveLocale } from "@/lib/i18n/getMessages";
import { localePageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const messages = getMessages(locale);
  return localePageMetadata(locale, "instagram-downloader", {
    title: messages.pages.downloader.title,
    description: messages.pages.downloader.description,
  });
}

export default function DownloaderPage() {
  return <DownloaderTool />;
}
