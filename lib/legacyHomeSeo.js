export const legacyHomeSeo = {
  en: {
    title: "Instagram Story Viewer — Watch and Download Public Instagram Stories Without Login | TheInstaViewer",
    description: "Use TheInstaViewer to watch and download public Instagram stories, highlights, reels, and posts without login. Enter a username and view available public content online.",
    h1: 'Instagram Story Viewer — Watch and Download Public Instagram Stories <span class="text-primary">Without Login</span>',
    keyword: "instagram story viewer",
  },
  es: {
    title: "Visor de historias de Instagram anónimo – Ver y descargar historias sin iniciar sesión",
    description: "Usa TheInstaViewer para ver historias, reels, publicaciones y destacados públicos de Instagram sin iniciar sesión. Introduce un nombre de usuario y descarga medios disponibles.",
    h1: "Visor de historias de Instagram anónimo – Ver y descargar historias sin iniciar sesión",
    keyword: "visor de historias de Instagram",
  },
  fr: {
    title: "Visualiseur Stories Instagram Anonyme | TheInstaViewer",
    description: "Regardez les Stories Instagram publiques anonymement, sans compte ni connexion. Consultez Reels, Highlights et publications gratuitement sur tous vos appareils",
    h1: 'Visualiseur de Stories Instagram <span class="text-primary">Anonyme</span>',
    keyword: "visualiseur de stories Instagram",
  },
  de: {
    title: "Instagram Story Viewer – Stories anonym ansehen & herunterladen",
    description: "Mit TheInstaViewer siehst du öffentliche Instagram Stories, Reels, Beiträge und Highlights ohne Login an und lädst verfügbare Medien herunter.",
    h1: 'Instagram Story Viewer – Stories <span class="text-primary">anonym ansehen</span>',
    keyword: "Instagram Story Viewer anonym",
  },
  it: {
    title: "Visualizzatore di Storie Instagram Anonimo | InstaViewer",
    description: "Guarda le Storie Instagram pubbliche in anonimo e senza accesso. Visualizza Reels, Highlights e post gratuitamente dal telefono o dal computer moderno.",
    h1: 'Visualizzatore Anonimo di Storie <span class="text-primary">Instagram</span>',
    keyword: "visualizzatore di storie Instagram",
  },
  ar: {
    title: "مشاهدة ستوري انستقرام بدون علم صاحبها | InstaViewer",
    description: "شاهد ستوري انستقرام العامة بدون تسجيل دخول وبشكل مجهول. تصفح القصص والريلز والهايلايت والمنشورات مجاناً وبسهولة من الهاتف أو الكمبيوتر الحديثة والآمنة.",
    h1: 'مشاهدة ستوري انستقرام <span class="text-primary">بشكل مجهول</span>',
    keyword: "عارض قصص انستقرام",
  },
  tr: {
    title: "AnonyIG | Anonim Instagram Hikaye İzle ve İndir 2026",
    description: "AnonyIG ile Instagram hikayelerini anonim izle ve indir. Giriş yapmadan ücretsiz story görüntüleme, hikaye ve reels indir. %100 gizli, hızlı ve ücretsiz.",
    h1: 'AnonyIG ile Anonim Instagram Hikaye <span class="text-primary">İzleme</span>',
    keyword: "anonyig",
  },
  vi: {
    title: "Trình xem story Instagram ẩn danh - Tải xuống miễn phí",
    description: "Xem Story Instagram công khai ẩn danh mà không cần đăng nhập. Duyệt Story, Reels, tin nổi bật và bài viết miễn phí trên điện thoại hoặc máy tính an toàn.",
    h1: 'Trình Xem Tin Instagram <span class="text-primary">Ẩn Danh</span>',
    keyword: "xem story Instagram ẩn danh",
  },
  "pt-BR": {
    title: "Ver Stories Anonimamente no Instagram | TheInstaViewer",
    description: "Veja stories do Instagram anonimamente com TheInstaViewer. Use sem login para visualizar e baixar stories, reels, posts e destaques públicos online grátis.",
    h1: 'Visualizador Anônimo de Histórias do <span class="text-primary">Instagram</span>',
    keyword: "story anônimo",
  },
  ko: {
    title: "인스타 스토리 몰래보기 무료 익명 뷰어 로그인 없이 온라인 보기 | TheInstaViewer",
    description: "로그인이나 계정 없이 공개 인스타 스토리를 익명으로 확인하세요. 스토리, 릴스, 하이라이트와 게시물을 휴대폰이나 컴퓨터에서 무료로 편리하게 볼 수 있습니다. 공개 프로필의 최신 콘텐츠를 안전하고 빠르게 검색하고 원하는 미디어를 간편하게 확인할 수 있습니다. 모든 기기에서 이용하세요.",
    h1: '인스타그램 스토리 <span class="text-primary">익명으로 보기</span>',
    keyword: "인스타 스토리 몰래보기",
  },
};

export function getLegacyHomeSeo(locale) {
  return legacyHomeSeo[locale] || legacyHomeSeo.en;
}
