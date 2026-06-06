import DownloaderTool from "@/components/DownloaderTool";
import { getMessages, resolveLocale } from "@/lib/i18n/getMessages";

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const messages = getMessages(locale);
  return {
    title: messages.pages.downloader.title,
    description: messages.pages.downloader.description,
  };
}

export default function DownloaderPage() {
  return <DownloaderTool />;
}
