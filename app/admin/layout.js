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
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
