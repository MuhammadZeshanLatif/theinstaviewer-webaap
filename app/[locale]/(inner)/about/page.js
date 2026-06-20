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
  const content = getTrustPageContent(locale, "about");

  return localePageMetadata(locale, "about", {
    title: content.metaTitle,
    description: content.metaDescription,
  });
}

export default async function AboutPage({ params }) {
  const locale = resolveLocale((await params).locale);
  const content = getTrustPageContent(locale, "about");
  const canonical = pageCanonicalUrl(locale, "about");

  return (
    <TrustPage
      content={content}
      schema={buildTrustPageSchema(locale, canonical, content, "AboutPage")}
    />
  );
}
