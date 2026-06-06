import Script from "next/script";
import HeaderSection from "@/components/sections/HeaderSection";
import FooterSection from "@/components/sections/FooterSection";
import RawHtmlSection from "@/components/RawHtmlSection";
import { getHomeSections } from "@/lib/homeContent";

export default function StaticMarketingPage({ html, modalHtml = "", inlineStyle = "", extraScripts = [] }) {
  const sections = getHomeSections();

  return (
    <>
      <HeaderSection html={sections.header} />
      {inlineStyle ? <style dangerouslySetInnerHTML={{ __html: inlineStyle }} /> : null}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .footer .list-unstyled li {
              padding: 0;
              background: transparent;
              border: 0;
              margin-bottom: 0.5rem;
              box-shadow: none;
              transform: none;
            }
            .footer .list-unstyled li:hover {
              padding: 0;
              background: transparent;
              border: 0;
              margin-bottom: 0.5rem;
              box-shadow: none;
              transform: none;
            }
          `,
        }}
      />
      <RawHtmlSection html={html} />
      {modalHtml ? <RawHtmlSection html={modalHtml} /> : null}
      <FooterSection html={sections.footer} />

      <Script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js" strategy="afterInteractive" />
      <Script src="/assets/js/main.js?v=1.1" strategy="afterInteractive" />
      {extraScripts.map((scriptContent, index) => (
        <Script key={index} id={`static-page-script-${index}`} strategy="afterInteractive">
          {scriptContent}
        </Script>
      ))}
    </>
  );
}
