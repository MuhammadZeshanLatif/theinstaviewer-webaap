import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { adminBackendConfigured, adminBackendFetch } from '@/lib/scraperAdmin';

async function requireAdmin() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!adminBackendConfigured()) {
    return NextResponse.json(
      { error: 'ADMIN_API_KEY is not configured on the Next.js server' },
      { status: 503 }
    );
  }
  return null;
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { res, data } = await adminBackendFetch('/admin/accounts');
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to reach scraper backend' },
      { status: 502 }
    );
  }
}

export async function POST(request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const username = body?.username?.trim().replace(/^@/, '');
  const password = body?.password?.trim();
  const proxy = body?.proxy?.trim() || null;
  const email = body?.email?.trim() || null;
  const emailAppPassword = body?.email_app_password?.trim() || null;

  if (!username || !password) {
    return NextResponse.json({ error: 'Username and password are required' }, { status: 400 });
  }

  try {
    const { res, data } = await adminBackendFetch('/admin/accounts', {
      method: 'POST',
      body: JSON.stringify({
        username,
        password,
        proxy,
        email,
        email_app_password: emailAppPassword,
      }),
    });
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to reach scraper backend' },
      { status: 502 }
    );
  }
}
