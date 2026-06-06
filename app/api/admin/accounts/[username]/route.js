import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { adminBackendConfigured, adminBackendFetch } from '@/lib/scraperAdmin';

export async function DELETE(_request, { params }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!adminBackendConfigured()) {
    return NextResponse.json(
      { error: 'ADMIN_API_KEY is not configured on the Next.js server' },
      { status: 503 }
    );
  }

  const { username } = await params;
  const target = decodeURIComponent(username || '').trim();
  if (!target) {
    return NextResponse.json({ error: 'Username required' }, { status: 400 });
  }

  try {
    const { res, data } = await adminBackendFetch(
      `/admin/accounts/${encodeURIComponent(target)}`,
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
