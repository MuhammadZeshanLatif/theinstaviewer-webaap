import { fetchInstagramData } from '@/lib/instaloaderBridge';

const ALLOWED_TYPES = ['profile', 'posts', 'reels', 'stories', 'highlights'];
const USERNAME_PATTERN = /^[a-zA-Z0-9._]{1,30}$/;

export async function GET(request) {
  const searchParams = request.nextUrl.searchParams;
  const username = searchParams.get('username')?.trim().replace(/^@/, '');
  const type = searchParams.get('type') || 'profile';

  if (!username) {
    return Response.json({ error: 'username parameter required' }, { status: 400 });
  }
  if (!ALLOWED_TYPES.includes(type)) {
    return Response.json(
      { error: `type must be one of: ${ALLOWED_TYPES.join(', ')}` },
      { status: 400 }
    );
  }
  if (!USERNAME_PATTERN.test(username)) {
    return Response.json({ error: 'Invalid Instagram username format' }, { status: 400 });
  }

  try {
    const data = await fetchInstagramData(username, type);
    return Response.json(data, {
      headers: { 'Cache-Control': 'public, max-age=300' },
    });
  } catch (err) {
    const status = err.message.includes('not found') ? 404 : 500;
    return Response.json({ error: err.message }, { status });
  }
}
