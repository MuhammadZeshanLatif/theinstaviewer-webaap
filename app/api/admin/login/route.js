import { NextResponse } from 'next/server';
import {
  adminPasswordConfigured,
  createSessionToken,
  sessionCookieOptions,
  verifyAdminPassword,
} from '@/lib/adminAuth';

export async function POST(request) {
  if (!adminPasswordConfigured()) {
    return NextResponse.json(
      { error: 'ADMIN_PASSWORD is not configured on the server' },
      { status: 503 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const password = body?.password?.trim();
  if (!password) {
    return NextResponse.json({ error: 'Password required' }, { status: 400 });
  }

  if (!verifyAdminPassword(password)) {
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
  }

  const token = createSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: 'Admin session secret is not configured (set ADMIN_API_KEY or ADMIN_PASSWORD)' },
      { status: 503 }
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(sessionCookieOptions(token));
  return response;
}
