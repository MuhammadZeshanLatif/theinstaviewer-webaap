import { fetchInstagramData } from "@/lib/instaloaderBridge";

const IG_URL_RE = /https?:\/\/(www\.)?instagram\.com\/(p|reel|tv|reels)\/[\w-]+/i;

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const mediaUrl = searchParams.get("url")?.trim();

  if (!mediaUrl) {
    return Response.json({ error: "url parameter required" }, { status: 400 });
  }

  if (!IG_URL_RE.test(mediaUrl)) {
    return Response.json(
      { error: "Please enter a valid Instagram post/reel/video URL (e.g. https://www.instagram.com/p/...)" },
      { status: 400 }
    );
  }

  try {
    // Pass the URL as the "username" argument and "url" as the type
    const data = await fetchInstagramData(mediaUrl, "url");
    return Response.json(data, {
      headers: { "Cache-Control": "public, max-age=300" },
    });
  } catch (err) {
    const status = err.message.includes("not found") ? 404 : 500;
    return Response.json({ error: err.message }, { status });
  }
}
