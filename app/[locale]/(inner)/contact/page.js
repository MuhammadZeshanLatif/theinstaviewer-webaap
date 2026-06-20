import TrustPage from "@/components/TrustPage";
import { resolveLocale } from "@/lib/i18n/getMessages";
import {
  localePageMetadata,
  pageCanonicalUrl,
} from "@/lib/seo";
import {
  buildTrustPageSchema,
  getTrustPageContent,
} from "@/lib/trustPagesContent";

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const content = getTrustPageContent(locale, "contact");

  return localePageMetadata(locale, "contact", {
    title: content.metaTitle,
    description: content.metaDescription,
  });
}

export default async function ContactPage({ params }) {
  const locale = resolveLocale((await params).locale);
  const content = getTrustPageContent(locale, "contact");
  const canonical = pageCanonicalUrl(locale, "contact");

  return (
    <TrustPage
      contact
      content={content}
      schema={buildTrustPageSchema(locale, canonical, content, "ContactPage")}
    />
  );
}
