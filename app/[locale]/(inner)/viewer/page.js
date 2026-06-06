import InstagramViewer from "@/components/InstagramViewer";
import { getMessages, resolveLocale } from "@/lib/i18n/getMessages";

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const messages = getMessages(locale);
  return {
    title: messages.pages.viewer.title,
    description: messages.pages.viewer.description,
  };
}

export default async function ViewerPage({ params }) {
  return <InstagramViewer />;
}
