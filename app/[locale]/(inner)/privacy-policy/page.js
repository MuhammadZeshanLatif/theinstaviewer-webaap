import PageHtml from "@/components/PageHtml";
import { getInnerPageHtml } from "@/lib/htmlExtract";
import { getMessages, resolveLocale } from "@/lib/i18n/getMessages";
import { localePageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const messages = getMessages(locale);
  return localePageMetadata(locale, "privacy-policy", {
    title: messages.pages.privacyPolicy.title,
    description: messages.pages.privacyPolicy.description,
  });
}

export default async function PrivacyPolicyPage({ params }) {
  const locale = resolveLocale((await params).locale);
  const html = getInnerPageHtml(locale, "privacy-policy");

  return <PageHtml html={html} />;
}
