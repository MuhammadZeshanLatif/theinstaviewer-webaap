// Vietnamese homepage (/vi/) metadata + JSON-LD.
//
// The Vietnamese home page uses the shared "new design" body (rendered from
// index.vi.html) but ships its own supplied metadata and structured data
// instead of the generic legacy pipeline used by the other locales.

export const VI_CANONICAL = "https://theinstaviewer.com/vi/";

// Supplied OG image (/images/og/xem-story-instagram-an-danh.jpg) is not yet
// uploaded, so we reuse the shared homepage OG image like every other locale.
export const VI_OG_IMAGE = "https://theinstaviewer.com/assets/images/theinstaviewer-og-v2.webp";

export const VI_META = {
  title: "Xem Story Instagram Ẩn Danh | The Insta Viewer",
  description:
    "Xem Story Instagram ẩn danh, Reels, bài viết và Highlights công khai mà không cần đăng nhập. Dùng miễn phí trên điện thoại và máy tính.",
  ogTitle: "Xem Story Instagram Ẩn Danh",
  ogDescription:
    "Xem Story, Reels, bài viết và Highlights Instagram công khai mà không cần đăng nhập.",
  ogLocale: "vi_VN",
  ogImageAlt: "Công cụ xem Story Instagram ẩn danh của The Insta Viewer",
};

// Supplied JSON-LD graphs, rendered verbatim so the emitted markup matches the
// approved schema exactly (WebPage + SoftwareApplication, FAQPage, Breadcrumb).
export const VI_SCHEMAS = [
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": "https://theinstaviewer.com/vi/#webpage",
        url: "https://theinstaviewer.com/vi/",
        name: "Xem Story Instagram Ẩn Danh | The Insta Viewer",
        description:
          "Xem Story Instagram ẩn danh, Reels, bài viết và Highlights công khai mà không cần đăng nhập. Dùng miễn phí trên điện thoại và máy tính.",
        inLanguage: "vi",
        isPartOf: {
          "@type": "WebSite",
          "@id": "https://theinstaviewer.com/#website",
          url: "https://theinstaviewer.com/",
          name: "The Insta Viewer",
        },
        about: {
          "@id": "https://theinstaviewer.com/vi/#software",
        },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: "https://theinstaviewer.com/assets/images/theinstaviewer-og-v2.webp",
          width: 1733,
          height: 909,
        },
      },
      {
        "@type": "SoftwareApplication",
        "@id": "https://theinstaviewer.com/vi/#software",
        name: "The Insta Viewer",
        url: "https://theinstaviewer.com/vi/",
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Web browser",
        inLanguage: "vi",
        description:
          "Công cụ web dùng để tìm và xem Story, Reels, bài viết và Highlights từ tài khoản Instagram công khai khi nội dung vẫn còn hiển thị.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        publisher: {
          "@type": "Organization",
          "@id": "https://theinstaviewer.com/#organization",
          name: "The Insta Viewer",
          url: "https://theinstaviewer.com/",
        },
      },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": "https://theinstaviewer.com/vi/#faq",
    mainEntity: [
      {
        "@type": "Question",
        name: "Làm thế nào để xem Story Instagram ẩn danh?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Nhập tên người dùng của một tài khoản Instagram công khai vào ô tìm kiếm và nhấn Xem Story. Chọn hồ sơ phù hợp, sau đó mở Story đang có sẵn. Bạn không cần đăng nhập Instagram để thực hiện tìm kiếm.",
        },
      },
      {
        "@type": "Question",
        name: "Tôi có cần tài khoản Instagram không?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Không. The Insta Viewer không yêu cầu bạn đăng nhập hoặc kết nối tài khoản Instagram cá nhân. Bạn chỉ cần biết tên người dùng của hồ sơ công khai muốn tìm.",
        },
      },
      {
        "@type": "Question",
        name: "Chủ tài khoản có biết tôi đã xem Story không?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The Insta Viewer không yêu cầu bạn đăng nhập hoặc kết nối tài khoản Instagram cá nhân để tìm nội dung công khai. Công cụ không sử dụng tài khoản Instagram do bạn cung cấp để thực hiện tìm kiếm. Điều này không phải là cam kết về quyền riêng tư tuyệt đối.",
        },
      },
      {
        "@type": "Question",
        name: "Tôi có thể xem tài khoản Instagram riêng tư không?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Không. Công cụ chỉ hỗ trợ tài khoản và nội dung công khai. The Insta Viewer không mở khóa hoặc vượt qua cài đặt quyền riêng tư.",
        },
      },
      {
        "@type": "Question",
        name: "Tại sao Story không xuất hiện?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Story có thể đã hết hạn, bị xóa, bị ẩn hoặc thuộc về tài khoản riêng tư. Tên người dùng cũng có thể đã thay đổi hoặc được nhập không chính xác.",
        },
      },
      {
        "@type": "Question",
        name: "The Insta Viewer có miễn phí không?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Bạn có thể tìm nội dung công khai mà không cần mua ứng dụng. Một số giới hạn kỹ thuật có thể được áp dụng để bảo vệ hiệu suất và ngăn lạm dụng.",
        },
      },
      {
        "@type": "Question",
        name: "Tôi có thể tải Story Instagram không?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Có thể, khi nội dung công khai được xử lý thành công và nút tải xuống xuất hiện. Hãy chỉ tải hoặc sử dụng nội dung khi bạn có quyền phù hợp.",
        },
      },
      {
        "@type": "Question",
        name: "Công cụ hoạt động trên thiết bị nào?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The Insta Viewer hoạt động trên các trình duyệt hiện đại của iPhone, iPad, Android, Windows và Mac. Bạn không cần cài đặt ứng dụng riêng.",
        },
      },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": "https://theinstaviewer.com/vi/#breadcrumb",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "The Insta Viewer",
        item: "https://theinstaviewer.com/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Xem Story Instagram ẩn danh",
        item: "https://theinstaviewer.com/vi/",
      },
    ],
  },
];
