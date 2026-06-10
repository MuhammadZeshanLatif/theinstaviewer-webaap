/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable streaming metadata to prevent server/client MetadataOutlet Suspense mismatch.
  // With streaming enabled the server renders the MetadataOutlet inline (no Suspense) while
  // the client always expects a Suspense boundary, causing the recoverable hydration error.
  htmlLimitedBots: /.*/,

  // Static export for cPanel-style hosting — no Node server. next/image needs
  // unoptimized output (no on-demand image server), and redirects()/rewrites()/
  // headers() aren't supported here — the legacy .html and locale redirects
  // they used to handle now live in public/.htaccess instead.
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
