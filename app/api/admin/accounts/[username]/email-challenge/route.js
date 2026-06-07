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

function targetUsername(params) {
  return decodeURIComponent(params?.username || '').trim();
}

export async function PUT(request, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const target = targetUsername(await params);
  if (!target) {
    return NextResponse.json({ error: 'Username required' }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const email = body?.email?.trim();
  const appPassword = body?.app_password?.trim();
  if (!email || !appPassword) {
    return NextResponse.json(
      { error: 'Recovery email and Gmail App Password are required' },
      { status: 400 }
    );
  }

  try {
    const { res, data } = await adminBackendFetch(
      `/admin/accounts/${encodeURIComponent(target)}/email-challenge`,
      {
        method: 'PUT',
        body: JSON.stringify({ email, app_password: appPassword }),
      }
    );
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to reach scraper backend' },
      { status: 502 }
    );
  }
}

export async function DELETE(_request, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const target = targetUsername(await params);
  if (!target) {
    return NextResponse.json({ error: 'Username required' }, { status: 400 });
  }

  try {
    const { res, data } = await adminBackendFetch(
      `/admin/accounts/${encodeURIComponent(target)}/email-challenge`,
      { method: 'DELETE' }
    );
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || 'Failed to reach scraper backend' },
      { status: 502 }
    );
  }
}
