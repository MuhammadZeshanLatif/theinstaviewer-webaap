import Link from "next/link";
import { localePath } from "@/lib/i18n/routing";

export default function Footer({ locale, messages }) {
  const home = localePath(locale);
  return (
    <footer className="footer bg-dark text-white py-5">
      <div className="container">
        <div className="row">
          <div className="col-lg-4 mb-4">
            <h3 className="h5">TheInstaViewer</h3>
            <p>{messages.footer.tagline}</p>
            <div className="social-links">
              <a href="https://x.com/TheInstaViewer" target="_blank" className="text-white me-3" rel="noreferrer">
                <i className="fab fa-twitter"></i>
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61582126665919"
                target="_blank"
                className="text-white me-3"
                rel="noreferrer"
              >
                <i className="fab fa-facebook"></i>
              </a>
              <a href="https://www.instagram.com/theinstaviewers7/" target="_blank" className="text-white me-3" rel="noreferrer">
                <i className="fab fa-instagram"></i>
              </a>
              <a href="https://www.pinterest.com/theinstaviewer/" target="_blank" className="text-white me-3" rel="noreferrer">
                <i className="fab fa-pinterest"></i>
              </a>
            </div>
          </div>

          <div className="col-lg-2 col-md-6 mb-4">
            <h3 className="h6">{messages.footer.quickLinks}</h3>
            <ul className="list-unstyled">
              <li>
                <Link href={home} className="text-white-50">
                  {messages.footer.viewsStories}
                </Link>
              </li>
              <li>
                <Link href={localePath(locale, "blog")} className="text-white-50">
                  {messages.footer.blog}
                </Link>
              </li>
              <li>
                <Link href={localePath(locale, "viewer")} className="text-white-50">
                  {messages.footer.viewer}
                </Link>
              </li>
              <li>
                <Link href={localePath(locale, "instagram-downloader")} className="text-white-50">
                  {messages.footer.downloader}
                </Link>
              </li>
              <li>
                <Link href={localePath(locale, "about")} className="text-white-50">
                  {messages.footer.about}
                </Link>
              </li>
              <li>
                <Link href={localePath(locale, "contact")} className="text-white-50">
                  {messages.footer.contact}
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-lg-2 col-md-6 mb-4">
            <h3 className="h6">{messages.footer.legal}</h3>
            <ul className="list-unstyled">
              <li>
                <Link href={localePath(locale, "privacy-policy")} className="text-white-50">
                  {messages.footer.privacyPolicy}
                </Link>
              </li>
              <li>
                <Link href={localePath(locale, "terms")} className="text-white-50">
                  {messages.footer.termsOfService}
                </Link>
              </li>
              <li>
                <a href="#" className="text-white-50">
                  {messages.footer.cookiePolicy}
                </a>
              </li>
            </ul>
          </div>

          <div className="col-lg-4 mb-4">
            <h3 className="h6">{messages.footer.newsletter}</h3>
            <p>{messages.footer.newsletterDesc}</p>
            <div className="input-group">
              <input type="email" className="form-control" placeholder={messages.footer.emailPlaceholder} />
              <button className="btn btn-primary" type="button">
                {messages.footer.subscribe}
              </button>
            </div>
          </div>
        </div>

        <hr className="my-4" />

        <div className="row align-items-center">
          <div className="col-md-6">
            <p className="mb-0">{messages.footer.copyright}</p>
          </div>
          <div className="col-md-6 text-md-end">
            <p className="mb-0">
              {messages.footer.madeWith} <i className="fas fa-heart text-danger"></i> for Instagram lovers
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
