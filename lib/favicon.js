/** Bump when favicon assets change to bust browser/CDN cache. */
export const FAVICON_VERSION = "10";

export const SITE_NAME = "TheInstaViewer";

export function faviconUrl(path) {
  return `${path}?v=${FAVICON_VERSION}`;
}
