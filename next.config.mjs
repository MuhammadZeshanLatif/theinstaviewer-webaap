/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable streaming metadata to prevent server/client MetadataOutlet Suspense mismatch.
  // With streaming enabled the server renders the MetadataOutlet inline (no Suspense) while
  // the client always expects a Suspense boundary, causing the recoverable hydration error.
  htmlLimitedBots: /.*/,

  async redirects() {
    return [
      { source: "/about.html", destination: "/en/about", permanent: true },
      { source: "/contact.html", destination: "/en/contact", permanent: true },
      { source: "/privacy.html", destination: "/en/privacy-policy", permanent: true },
      { source: "/terms.html", destination: "/en/terms", permanent: true },
      { source: "/blog/index.html", destination: "/blog", permanent: true },
      { source: "/blog/:path*.html", destination: "/blog/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
