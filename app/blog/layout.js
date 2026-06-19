/* eslint-disable @next/next/no-css-tags, @next/next/no-page-custom-font */
import Script from "next/script";
import BlogShell from "@/components/BlogShell";
import FaviconLinks from "@/components/FaviconLinks";
import { getMessages } from "@/lib/i18n/getMessages";
import { SITE_ORIGIN } from "@/lib/seo";

export const metadata = {
  metadataBase: new URL(SITE_ORIGIN),
};

export default function BlogLayout({ children }) {
  const { locales } = require("@/lib/i18n/config");
  const allMessages = Object.fromEntries(
    locales.map((code) => [code, getMessages(code)]),
  );
  const messages = allMessages["en"];

  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <meta charSet="UTF-8" />
        <meta httpEquiv="Content-Language" content="en" />
        <meta name="theme-color" content="#ffffff" />
        <meta name="author" content="TheInstaViewer" />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7120092717820361"
          crossOrigin="anonymous"
        />
        <FaviconLinks />
        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet" />
        <link rel="stylesheet" href="/assets/fonts/css/all.min.css" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Open+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css" />
        <link rel="stylesheet" href="/assets/css/main.css?v=1.1" />
        <link rel="stylesheet" href="/assets/css/components.css" />
        <link rel="stylesheet" href="/assets/css/responsive.css" />
        <link rel="stylesheet" href="/assets/css/dark-theme.css" />
        <link rel="stylesheet" href="/assets/css/blog.css" />
      </head>
      <body suppressHydrationWarning>
        <BlogShell messages={messages} allMessages={allMessages}>{children}</BlogShell>
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-EL175TZEBS" strategy="afterInteractive" />
        <Script id="ga-blog-1" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-EL175TZEBS');
          `}
        </Script>
      </body>
    </html>
  );
}
