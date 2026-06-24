"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import AdUnit from "@/components/AdUnit";
import AdPlacementFix from "@/components/AdPlacementFix";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AdsenseBoot from "@/components/AdsenseBoot";

function resolveActivePage(pathname) {
  if (pathname.includes("/about")) return "about";
  if (pathname.includes("/contact")) return "contact";
  if (pathname.includes("/blog")) return "blog";
  if (pathname.includes("/instagram-downloader")) return "downloader";
  return "home";
}

const footerListStyle = `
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
`;

export default function LocaleShell({ locale, messages, children }) {
  const pathname = usePathname();
  const activePage = resolveActivePage(pathname);
  const isCheckInstaPreview = pathname.includes("/check-insta-page");

  return (
    <>
      <AdPlacementFix />
      <Header locale={locale} messages={messages} activePage={activePage} />
      <style dangerouslySetInnerHTML={{ __html: footerListStyle }} />
      {/* Top leaderboard — below header, above page content */}
      {isCheckInstaPreview ? null : <AdUnit />}
      <main className="locale-page-main">{children}</main>
      {/* Bottom banner — above footer */}
      {isCheckInstaPreview ? null : <AdUnit />}
      <Footer locale={locale} messages={messages} />
      <Script
        src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"
        strategy="afterInteractive"
      />
      <Script src="/assets/js/main.js?v=1.1" strategy="afterInteractive" />
      <AdsenseBoot />
    </>
  );
}
