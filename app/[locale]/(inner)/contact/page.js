import ContactFormHandler from "@/components/ContactFormHandler";
import PageHtml from "@/components/PageHtml";
import { getContactModalHtml, getInnerPageHtml } from "@/lib/htmlExtract";
import { getMessages, resolveLocale } from "@/lib/i18n/getMessages";
import { localePageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const messages = getMessages(locale);
  return localePageMetadata(locale, "contact", {
    title: messages.pages.contact.title,
    description: messages.pages.contact.description,
  });
}

export default async function ContactPage({ params }) {
  const locale = resolveLocale((await params).locale);
  const html = getInnerPageHtml(locale, "contact");
  const modalHtml = getContactModalHtml(locale);

  return (
    <>
      <PageHtml html={`${html}\n${modalHtml}`} />
      <ContactFormHandler />
    </>
  );
}
