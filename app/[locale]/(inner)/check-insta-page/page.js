import { redirect } from "next/navigation";
import CheckInstaPage from "@/components/CheckInstaPage";
import { defaultLocale, resolveLocale } from "@/lib/i18n/config";
import { homeCanonicalUrl } from "@/lib/seo";

/** Private staging URL — never index; canonical always points at the public homepage. */
const PREVIEW_ROBOTS = {
  index: false,
  follow: false,
  nocache: true,
  noarchive: true,
  nosnippet: true,
  noimageindex: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
    noarchive: true,
    nosnippet: true,
  },
};

export async function generateMetadata() {
  return {
    title: "Check Insta Page Preview | TheInstaViewer",
    description: "Private design preview — not for search engines.",
    robots: PREVIEW_ROBOTS,
    alternates: {
      canonical: homeCanonicalUrl(defaultLocale),
    },
  };
}

export default async function CheckInstaPreviewPage({ params }) {
  const locale = resolveLocale((await params).locale);
  if (locale !== defaultLocale) {
    redirect(`/${defaultLocale}/check-insta-page/`);
  }
  return <CheckInstaPage />;
}
