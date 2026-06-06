const BACKEND_URL = (
  process.env.SCRAPER_BACKEND_URL || 'http://localhost:8000'
).replace(/\/$/, '');

function adminKey() {
  return process.env.ADMIN_API_KEY?.trim() || '';
}

export function adminBackendConfigured() {
  return Boolean(adminKey());
}

export async function adminBackendFetch(path, options = {}) {
  const key = adminKey();
  if (!key) {
    throw new Error('ADMIN_API_KEY is not configured on the Next.js server');
  }

  const res = await fetch(`${BACKEND_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Admin-Key': key,
      ...(options.headers || {}),
    },
    cache: 'no-store',
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  return { res, data };
}
