"use client";

import Image from "next/image";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { localePath } from "@/lib/i18n/routing";

export default function Header({ locale, messages, activePage }) {
  const home = localePath(locale);

  return (
    <header className="header sticky-top">
      <nav className="navbar navbar-expand-lg navbar-light shadow-sm">
        <div className="container">
          <a className="navbar-brand" href={home}>
            <Image
              src="/assets/images/logo.webp"
              alt="TheInstaViewer Logo"
              width={40}
              height={40}
              className="d-inline-block align-text-top"
            />
            <span className="brand-text">TheInstaViewer</span>
          </a>

          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <a className={`nav-link${activePage === "home" ? " active" : ""}`} href={home}>
                  {messages.nav.viewsStories}
                </a>
              </li>
              <li className="nav-item">
                <a className={`nav-link${activePage === "blog" ? " active" : ""}`} href={localePath(locale, "blog")}>
                  {messages.nav.blog}
                </a>
              </li>
              <li className="nav-item">
                <a className={`nav-link${activePage === "downloader" ? " active" : ""}`} href={localePath(locale, "instagram-downloader")}>
                  {messages.nav.downloader}
                </a>
              </li>
              <li className="nav-item">
                <a className={`nav-link${activePage === "about" ? " active" : ""}`} href={localePath(locale, "about")}>
                  {messages.nav.about}
                </a>
              </li>
              <li className="nav-item">
                <a className={`nav-link${activePage === "contact" ? " active" : ""}`} href={localePath(locale, "contact")}>
                  {messages.nav.contact}
                </a>
              </li>
              <LanguageSwitcher locale={locale} />
              <li className="nav-item">
                <button className="btn btn-link nav-link theme-toggle" id="themeToggle" type="button">
                  <i className="fas fa-moon"></i>
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}
