/* eslint-disable @next/next/no-css-tags, @next/next/no-page-custom-font */
import Script from "next/script";
import LocaleShell from "@/components/LocaleShell";
import { locales, isRtlLocale, resolveLocale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/getMessages";
import { SITE_ORIGIN } from "@/lib/seo";

export const metadata = {
  metadataBase: new URL(SITE_ORIGIN),
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }) {
  const { locale: localeParam } = await params;
  const locale = resolveLocale(localeParam);
  const dir = isRtlLocale(locale) ? "rtl" : "ltr";
  const messages = getMessages(locale);

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <head>
        <meta charSet="UTF-8" />
        <meta httpEquiv="Content-Language" content={locale} />
        <meta name="theme-color" content="#000000" />
        <meta name="author" content="TheInstaViewer" />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7120092717820361"
          crossOrigin="anonymous"
        />

        <link rel="icon" type="image/x-icon" href="/favicon.ico?v=2" sizes="any" />
        <link rel="icon" type="image/x-icon" href="/favicon.ico?v=2" sizes="32x32" />
        <link rel="apple-touch-icon" href="/assets/images/TheInstaViewer-logo.webp" />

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
        <link rel="stylesheet" href="/assets/css/results.css" />
        <link rel="stylesheet" href="/assets/css/dark-theme.css" />
        <link rel="stylesheet" href="/assets/css/hero-influencer-carousel.css" />
      </head>
      <body suppressHydrationWarning>
        <LocaleShell locale={locale} messages={messages}>
          {children}
        </LocaleShell>
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-EL175TZEBS" strategy="afterInteractive" />
        <Script id="ga-1" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-EL175TZEBS');
          `}
        </Script>
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-QQDTSM7DM0" strategy="afterInteractive" />
        <Script id="ga-2" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-QQDTSM7DM0');
          `}
        </Script>
      </body>
    </html>
  );
}
