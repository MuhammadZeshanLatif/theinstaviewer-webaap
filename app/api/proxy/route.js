const ALLOWED_HOSTS = [
  "instagram.com",
  "cdninstagram.com",
  "fbcdn.net",
  "fbsbx.com",
];

function isAllowed(rawUrl) {
  try {
    const { hostname } = new URL(rawUrl);
    return ALLOWED_HOSTS.some((h) => hostname === h || hostname.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

const UPSTREAM_HEADERS = {
  Referer: "https://www.instagram.com/",
  Origin: "https://www.instagram.com",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Accept: "*/*",
  "Accept-Language": "en-US,en;q=0.9",
  "sec-fetch-dest": "empty",
  "sec-fetch-mode": "cors",
  "sec-fetch-site": "cross-site",
};

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const mediaUrl = searchParams.get("url");
  const download = searchParams.get("download") === "1";
  const filename = searchParams.get("filename") || "instagram-media";

  if (!mediaUrl) {
    return new Response("Missing url parameter", { status: 400 });
  }

  if (!isAllowed(mediaUrl)) {
    return new Response("URL not allowed", { status: 403 });
  }

  // Forward Range header so HTML5 video seeking works
  const rangeHeader = request.headers.get("Range");
  const fetchHeaders = { ...UPSTREAM_HEADERS };
  if (rangeHeader) {
    fetchHeaders["Range"] = rangeHeader;
  }

  let upstream;
  try {
    upstream = await fetch(mediaUrl, {
      headers: fetchHeaders,
      redirect: "follow",
    });
  } catch {
    return new Response("Failed to fetch media", { status: 502 });
  }

  if (!upstream.ok && upstream.status !== 206) {
    return new Response(`Upstream error: ${upstream.status}`, {
      status: upstream.status,
    });
  }

  const contentType =
    upstream.headers.get("content-type") || "application/octet-stream";
  const contentLength = upstream.headers.get("content-length");
  const contentRange = upstream.headers.get("content-range");
  const acceptRanges = upstream.headers.get("accept-ranges");

  const responseHeaders = new Headers();
  responseHeaders.set("Content-Type", contentType);
  responseHeaders.set("Cache-Control", "public, max-age=3600");

  if (contentLength) responseHeaders.set("Content-Length", contentLength);
  if (contentRange) responseHeaders.set("Content-Range", contentRange);
  if (acceptRanges) responseHeaders.set("Accept-Ranges", acceptRanges);
  else responseHeaders.set("Accept-Ranges", "bytes");

  if (download) {
    responseHeaders.set(
      "Content-Disposition",
      `attachment; filename="${filename}"`
    );
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}
