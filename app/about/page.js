import StaticMarketingPage from "@/components/pages/StaticMarketingPage";
import { getAboutPageContent } from "@/lib/staticPagesContent";

export const metadata = {
  title: "About Us - TheInstaViewer | Anonymous Instagram Story Viewer",
  description:
    "Learn about TheInstaViewer - the leading anonymous Instagram story viewer. Discover our mission to provide safe, secure, and private Instagram browsing.",
};

export default function AboutPage() {
  const { html, inlineStyle } = getAboutPageContent();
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

  return <StaticMarketingPage html={html} inlineStyle={`${inlineStyle}\n${heroFixStyle}`} />;
}
