import { faviconUrl } from "@/lib/favicon";

/** Explicit <head> favicon links (matches legacy index.html pattern). */
export default function FaviconLinks() {
  return (
    <>
      <link rel="icon" href={faviconUrl("/favicon.ico")} sizes="any" />
      <link
        rel="icon"
        type="image/png"
        href={faviconUrl("/favicon-32x32.png")}
        sizes="32x32"
      />
      <link
        rel="icon"
        type="image/png"
        href={faviconUrl("/favicon-16x16.png")}
        sizes="16x16"
      />
      <link rel="apple-touch-icon" href={faviconUrl("/apple-touch-icon.png")} />
      <link rel="manifest" href={faviconUrl("/site.webmanifest")} />
    </>
  );
}
