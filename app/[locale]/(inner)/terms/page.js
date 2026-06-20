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
  const content = getTrustPageContent(locale, "terms");

  return localePageMetadata(locale, "terms", {
    title: content.metaTitle,
    description: content.metaDescription,
  });
}

export default async function TermsPage({ params }) {
  const locale = resolveLocale((await params).locale);
  const content = getTrustPageContent(locale, "terms");
  const canonical = pageCanonicalUrl(locale, "terms");

  return (
    <TrustPage
      content={content}
      schema={buildTrustPageSchema(locale, canonical, content)}
    />
  );
}
