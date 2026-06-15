import PageHtml from "@/components/PageHtml";
import { getInnerPageHtml, getInnerPageInlineStyle } from "@/lib/htmlExtract";
import { getMessages, resolveLocale } from "@/lib/i18n/getMessages";
import { localePageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const messages = getMessages(locale);
  return localePageMetadata(locale, "about", {
    title: messages.pages.about.title,
    description: messages.pages.about.description,
  });
}

const heroFixStyle = `
  .about-hero {
    padding-top: 120px !important;
    padding-bottom: 120px !important;
  }
  .about-hero .about-hero-content {
    max-width: 920px;
    margin: 0 auto;
    text-align: center;
  }
  .about-hero .hero-badges,
  .about-hero .hero-cta-buttons,
  .about-hero .hero-stats {
    justify-content: center;
  }
  .about-hero .hero-visual {
    display: none !important;
  }
  @media (max-width: 768px) {
    .about-hero {
      padding-top: 85px !important;
      padding-bottom: 85px !important;
    }
  }
`;

export default async function AboutPage({ params }) {
  const locale = resolveLocale((await params).locale);
  const html = getInnerPageHtml(locale, "about");
  const inlineStyle = getInnerPageInlineStyle("about");

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `${inlineStyle}\n${heroFixStyle}` }} />
      <PageHtml html={html} />
    </>
  );
}
