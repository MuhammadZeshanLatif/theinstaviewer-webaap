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
  const content = getTrustPageContent(locale, "privacy");

  return localePageMetadata(locale, "privacy-policy", {
    title: content.metaTitle,
    description: content.metaDescription,
  });
}

export default async function PrivacyPolicyPage({ params }) {
  const locale = resolveLocale((await params).locale);
  const content = getTrustPageContent(locale, "privacy");
  const canonical = pageCanonicalUrl(locale, "privacy-policy");

  return (
    <TrustPage
      content={content}
      schema={buildTrustPageSchema(locale, canonical, content)}
    />
  );
}
