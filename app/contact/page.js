import StaticMarketingPage from "@/components/pages/StaticMarketingPage";
import { getContactPageContent } from "@/lib/staticPagesContent";

export const metadata = {
  title: "Contact Us - TheInstaViewer | Get Support & Help",
  description:
    "Contact TheInstaViewer for support, feedback, or inquiries about our anonymous Instagram story viewer. We're here to help you browse Instagram privately.",
};

const contactSubmitScript = `
  document.getElementById('contactForm').addEventListener('submit', function(e) {
      e.preventDefault();
      setTimeout(function() {
          var successModal = new bootstrap.Modal(document.getElementById('successModal'));
          successModal.show();
          document.getElementById('contactForm').reset();
      }, 1000);
  });
`;

export default function ContactPage() {
  const { html, modalHtml } = getContactPageContent();
  return <StaticMarketingPage html={html} modalHtml={modalHtml} extraScripts={[contactSubmitScript]} />;
}
