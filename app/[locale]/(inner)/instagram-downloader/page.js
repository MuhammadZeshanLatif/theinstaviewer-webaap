import DownloaderTool from "@/components/DownloaderTool";
import { getMessages, resolveLocale } from "@/lib/i18n/getMessages";
import { localePageMetadata, pageCanonicalUrl } from "@/lib/seo";

const FAQ_ITEMS = [
  { q: "What is an Instagram Downloader?", a: "A free online tool to download Instagram videos, photos, reels, stories, IGTV and more in high quality." },
  { q: "Is Instagram Downloader free?", a: "Yes, completely free with no hidden charges." },
  { q: "How do I download Instagram videos?", a: "Copy the video link from Instagram, paste it into the box above and click Download." },
  { q: "Can I download Instagram Reels?", a: "Yes, you can download Instagram Reels in HD quality easily." },
  { q: "Can I download Instagram Stories?", a: "Yes, you can download Instagram Stories anonymously." },
  { q: "Can I download Instagram photos?", a: "Yes, in original quality." },
  { q: "Do I need to log in?", a: "No login or account needed." },
  { q: "Can I download private Instagram content?", a: "No, this tool only works with public Instagram content." },
  { q: "Where are downloaded files saved?", a: "Files go to your device's default Downloads folder." },
  { q: "Does the tool store my links?", a: "No, we do not store any of your links or files. Your privacy is safe." },
];

function buildFaqSchema(canonical) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        "@id": `${canonical}#faq`,
        mainEntity: FAQ_ITEMS.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
      {
        "@type": "HowTo",
        name: "How to Download from Instagram",
        step: [
          { "@type": "HowToStep", name: "Copy the Instagram URL", text: "Open Instagram and copy the link of the content you want to download." },
          { "@type": "HowToStep", name: "Paste the Link", text: "Paste the copied Instagram link into the input box." },
          { "@type": "HowToStep", name: "Click Download and Save", text: "Click the download button and save the file to your device instantly." },
        ],
      },
    ],
  });
}

export async function generateMetadata({ params }) {
  const locale = resolveLocale((await params).locale);
  const messages = getMessages(locale);
  return localePageMetadata(locale, "instagram-downloader", {
    title: messages.pages.downloader.title,
    description: messages.pages.downloader.description,
  });
}

export default async function DownloaderPage({ params }) {
  const locale = resolveLocale((await params).locale);
  const canonical = pageCanonicalUrl(locale, "instagram-downloader");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: buildFaqSchema(canonical) }}
      />
      <DownloaderTool />
    </>
  );
}
