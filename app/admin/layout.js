import FaviconLinks from "@/components/FaviconLinks";
import { SITE_ORIGIN } from "@/lib/seo";

export const metadata = {
  title: "Admin | TheInstaViewer",
  robots: { index: false, follow: false },
  metadataBase: new URL(SITE_ORIGIN),
};

export default function AdminLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <FaviconLinks />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
