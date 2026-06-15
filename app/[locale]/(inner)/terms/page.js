import PageHtml from "@/components/PageHtml";
import { getInnerPageHtml } from "@/lib/htmlExtract";
import { getMessages, resolveLocale } from "@/lib/i18n/getMessages";
import { localePageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const messages = getMessages(locale);
  return localePageMetadata(locale, "terms", {
    title: messages.pages.terms.title,
    description: messages.pages.terms.description,
  });
}

export default async function TermsPage({ params }) {
  const locale = resolveLocale((await params).locale);
  const html = getInnerPageHtml(locale, "terms");

  return <PageHtml html={html} />;
}
