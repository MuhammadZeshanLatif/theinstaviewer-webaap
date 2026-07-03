/* eslint-disable @next/next/no-html-link-for-pages */
export const metadata = {
  title: "Page Not Found — TheInstaViewer",
  robots: "noindex, follow",
};

export default function NotFound() {
  return (
    <html lang="en" dir="ltr">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body style={{ margin: 0 }}>
      <style>{`
        .nf-body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 80vh;
          color: #333;
          padding: 20px;
        }
        .nf-box {
          text-align: center;
          max-width: 500px;
          width: 100%;
          padding: 40px 20px;
          background: rgba(255,255,255,0.9);
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }
        .nf-logo {
          font-size: 1.8em;
          font-weight: bold;
          background: linear-gradient(45deg,#e1306c,#fd1d1d,#fcaf45);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .nf-icon {
          font-size: 3.5em;
          margin-bottom: 16px;
          display: block;
          animation: nf-pulse 2s infinite;
        }
        @keyframes nf-pulse {
          0%,100% { transform: scale(1); }
          50%      { transform: scale(1.12); }
        }
        .nf-h1 {
          font-size: 6em;
          font-weight: 900;
          background: linear-gradient(45deg,#E1306C,#405DE6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin: 0 0 12px;
          line-height: 1;
        }
        .nf-p {
          font-size: 1.1em;
          margin-bottom: 28px;
          opacity: 0.8;
          line-height: 1.6;
        }
        .nf-btn {
          display: inline-block;
          padding: 12px 32px;
          background: linear-gradient(45deg,#E1306C,#405DE6);
          color: white;
          text-decoration: none;
          border-radius: 25px;
          font-weight: bold;
          transition: transform 0.25s, box-shadow 0.25s;
        }
        .nf-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 18px rgba(225,48,108,0.4);
          color: white;
        }
        .nf-links {
          margin-top: 22px;
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 10px 20px;
          font-size: 0.98em;
        }
        .nf-links a {
          color: #405DE6;
          text-decoration: none;
          font-weight: 600;
        }
        .nf-links a:hover { text-decoration: underline; }
      `}</style>

      <div className="nf-body">
        <div className="nf-box">
          <div className="nf-logo">
            <span>💖</span>
            <span>TheInstaViewer</span>
            <span>📸</span>
          </div>
          <span className="nf-icon">🔍</span>
          <h1 className="nf-h1">404</h1>
          <p className="nf-p">
            Sorry, the page you are looking for seems to be lost.<br />
            Head back to the homepage to keep viewing Instagram stories anonymously.
          </p>
          <a href="/" className="nf-btn">Return to Homepage</a>
          <nav className="nf-links" aria-label="Helpful links">
            <a href="/">Home</a>
            <a href="/en/blog/">Blog</a>
            <a href="/en/instagram-downloader/">Instagram Downloader</a>
            <a href="/en/contact/">Contact</a>
          </nav>
        </div>
      </div>
      </body>
    </html>
  );
}
