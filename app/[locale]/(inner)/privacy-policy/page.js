import PageHtml from "@/components/PageHtml";
import { getInnerPageHtml } from "@/lib/htmlExtract";
import { getMessages, resolveLocale } from "@/lib/i18n/getMessages";

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const messages = getMessages(locale);
  return {
    title: messages.pages.privacyPolicy.title,
    description: messages.pages.privacyPolicy.description,
  };
}

export default async function PrivacyPolicyPage({ params }) {
  const locale = resolveLocale((await params).locale);
  const html = getInnerPageHtml(locale, "privacy-policy");

  return <PageHtml html={html} />;
}
