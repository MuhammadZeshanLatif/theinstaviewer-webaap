import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE_DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "imports",
  "check-insta-page-source",
  "theinstaviewer_static_homepage",
);

const SOURCE_BY_LOCALE = {
  en: path.join(SOURCE_DIR, "index.html"),
  de: path.join(SOURCE_DIR, "index.de.html"),
  es: path.join(SOURCE_DIR, "index.es.html"),
  it: path.join(SOURCE_DIR, "index.it.html"),
  tr: path.join(SOURCE_DIR, "index.tr.html"),
  fr: path.join(SOURCE_DIR, "index.fr.html"),
  vi: path.join(SOURCE_DIR, "index.vi.html"),
  "pt-BR": path.join(SOURCE_DIR, "index.pt-br.html"),
};

const EN_STRIP_SECTIONS = [
  /<section class="table-section container">\s*<h2>Public vs Private Instagram Content[\s\S]*?<\/section>/i,
  /<section class="section container">\s*<h2>Instagram Story Viewer for iPhone[\s\S]*?<\/section>/i,
  /<section class="why-section">[\s\S]*?<\/section>/i,
  /<section class="two-col container" id="safety">[\s\S]*?<\/section>/i,
  /<section class="closing">[\s\S]*?<\/section>/i,
];

const HERO_WIRING = {
  en: {
    input:
      '<input id="usernameInput" type="text" placeholder="Enter Instagram username" aria-label="Enter Instagram username" autocomplete="off" />',
    inputMatch:
      /<input type="text" placeholder="Enter Instagram username" aria-label="Enter Instagram username" \/>/,
    button: '<button id="searchBtn" type="button">View Stories</button>',
    buttonMatch: /<button type="submit">View Stories<\/button>/,
    phoneAlt: "Instagram profile mockup on a smartphone",
  },
  de: {
    input:
      '<input id="usernameInput" type="text" placeholder="Instagram-Benutzername" aria-label="Instagram-Benutzername" autocomplete="off" />',
    inputMatch:
      /<input type="text" placeholder="Instagram-Benutzername" aria-label="Instagram-Benutzername" \/>/,
    button: '<button id="searchBtn" type="button">Stories ansehen</button>',
    buttonMatch: /<button type="submit">Stories ansehen<\/button>/,
    phoneAlt: "Instagram-Profil auf einem Smartphone",
  },
  es: {
    input:
      '<input id="usernameInput" type="text" placeholder="Nombre de usuario de Instagram" aria-label="Nombre de usuario de Instagram" autocomplete="off" />',
    inputMatch:
      /<input type="text" placeholder="Nombre de usuario de Instagram" aria-label="Nombre de usuario de Instagram" \/>/,
    button: '<button id="searchBtn" type="button">Ver historias</button>',
    buttonMatch: /<button type="submit">Ver historias<\/button>/,
    phoneAlt: "Perfil de Instagram en un smartphone",
  },
  "pt-BR": {
    input:
      '<input id="usernameInput" type="text" placeholder="Digite o nome de usuário do Instagram" aria-label="Digite o nome de usuário do Instagram" autocomplete="off" />',
    inputMatch:
      /<input type="text" placeholder="Digite o nome de usuário do Instagram" aria-label="Digite o nome de usuário do Instagram" \/>/,
    button: '<button id="searchBtn" type="button">Ver Stories Anonimamente</button>',
    buttonMatch: /<button type="submit">Ver Stories Anonimamente<\/button>/,
    phoneAlt: "",
  },
  it: {
    input:
      '<input id="usernameInput" type="text" placeholder="Username per storie anonime..." aria-label="Username per storie anonime..." autocomplete="off" />',
    inputMatch:
      /<input type="text" placeholder="Username per storie anonime\.\.\." aria-label="Username per storie anonime\.\.\." \/>/,
    button: '<button id="searchBtn" type="button">visualizza storie</button>',
    buttonMatch: /<button type="submit">visualizza storie<\/button>/,
    phoneAlt: "Profilo Instagram su uno smartphone",
  },
  tr: {
    input:
      '<input id="usernameInput" type="text" placeholder="Instagram kullanıcı adı..." aria-label="Instagram kullanıcı adı..." autocomplete="off" />',
    inputMatch:
      /<input type="text" placeholder="Instagram kullanıcı adı\.\.\." aria-label="Instagram kullanıcı adı\.\.\." \/>/,
    button: '<button id="searchBtn" type="button">Hikaye İzle</button>',
    buttonMatch: /<button type="submit">Hikaye İzle<\/button>/,
    phoneAlt: "AnonyIG ile anonim story izleme aracı",
  },
  fr: {
    input:
      '<input id="usernameInput" type="text" placeholder="Nom d\'utilisateur Instagram" aria-label="Nom d\'utilisateur Instagram" autocomplete="off" />',
    inputMatch:
      /<input type="text" placeholder="Nom d'utilisateur Instagram" aria-label="Nom d'utilisateur Instagram" \/>/,
    button: '<button id="searchBtn" type="button">Voir les Stories</button>',
    buttonMatch: /<button type="submit">Voir les Stories<\/button>/,
    phoneAlt: "Profil Instagram sur un smartphone",
  },
  vi: {
    input:
      '<input id="usernameInput" type="text" placeholder="Tên người dùng Instagram" aria-label="Tên người dùng Instagram" autocomplete="off" />',
    inputMatch:
      /<input type="text" placeholder="Tên người dùng Instagram" aria-label="Tên người dùng Instagram" \/>/,
    button: '<button id="searchBtn" type="button">Xem Story</button>',
    buttonMatch: /<button type="submit">Xem Story<\/button>/,
    phoneAlt: "Hồ sơ Instagram trên điện thoại",
  },
};

/**
 * Map the standalone design's plain class names onto the scoped CSS-module
 * class names. Unknown names (none expected) pass through unchanged.
 */
function mapClasses(html, styleModule) {
  return html.replace(/class="([^"]+)"/g, (_, value) => {
    const mapped = value
      .split(/\s+/)
      .filter(Boolean)
      .map((name) => styleModule[name] || name)
      .join(" ");
    return `class="${mapped}"`;
  });
}

function applyAssetPatches(html, locale) {
  const wiring = HERO_WIRING[locale] || HERO_WIRING.en;

  return html
    .replaceAll('src="assets/', 'src="/assets/check-insta-page/')
    .replaceAll('src="/assets/check-insta-page/images/pics/', 'src="/assets/images/pics/')
    .replace(
      /\/assets\/check-insta-page\/images\/(hero-phone|media-download-bundle|section-download-media|section-search-bar|section-stories-reels-posts)\.webp"/g,
      "/assets/check-insta-page/images/$1.webp?v=20260624-alpha\"",
    )
    .replace(
      '<img class="hero-bg" src="/assets/check-insta-page/images/hero-gradient-bg.webp" alt="" />',
      '<img class="hero-bg" src="/assets/check-insta-page/images/hero-gradient-bg.webp?v=20260624-speed" alt="" fetchpriority="high" decoding="async" />',
    )
    .replace(
      new RegExp(
        `<img class="phone" src="/assets/check-insta-page/images/hero-phone.webp\\?v=20260624-alpha" alt="${wiring.phoneAlt.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}" />`,
      ),
      `<img class="phone" src="/assets/check-insta-page/images/hero-phone.webp?v=20260624-alpha" alt="${wiring.phoneAlt}" fetchpriority="high" decoding="async" />`,
    )
    .replace(
      /<img(?![^>]*(?:loading=|fetchpriority=|class="float-icon))/g,
      '<img loading="lazy" decoding="async"',
    )
    .replace(
      /<img class="float-icon/g,
      '<img decoding="async" class="float-icon',
    )
    .replace(
      '<form class="hero-search" id="viewer">',
      '<div class="hero-search" id="viewer">',
    )
    .replace(wiring.inputMatch, wiring.input)
    .replace(wiring.buttonMatch, wiring.button)
    .replace("</form>", "</div>");
}

function injectResultsSection(html) {
  const heroEnd = html.indexOf("</section>");
  if (heroEnd === -1) return html;
  const insertAt = heroEnd + "</section>".length;
  return (
    html.slice(0, insertAt) +
    '<section id="resultsSection" hidden aria-live="polite"></section>' +
    html.slice(insertAt)
  );
}

/**
 * Build the new TheInstaViewer design body (hero → FAQ) from the standalone
 * static source. English trims a few supplementary sections; German, Spanish,
 * Italian, Turkish, and Brazilian Portuguese keep the full localized layout. Wires the hero
 * search box to the React viewer and
 * injects the #resultsSection anchor the viewer mounts after.
 */
export function getNewDesignHtml(styleModule, locale = "en") {
  const sourcePath = SOURCE_BY_LOCALE[locale] || SOURCE_BY_LOCALE.en;
  const source = fs.readFileSync(sourcePath, "utf8");
  let html = source.match(/<main>([\s\S]*?)<\/main>/i)?.[1] || "";

  if (locale === "en") {
    for (const pattern of EN_STRIP_SECTIONS) {
      html = html.replace(pattern, "");
    }
  }

  html = applyAssetPatches(html, locale);
  html = injectResultsSection(html);

  return mapClasses(html, styleModule);
}
