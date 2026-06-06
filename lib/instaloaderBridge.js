// Talks to the standalone scraper backend (theinstaviewer-backend) over HTTP.
// The function signature is unchanged so existing API routes keep working.

const BACKEND_URL = (
  process.env.SCRAPER_BACKEND_URL || 'http://localhost:8000'
).replace(/\/$/, '');
const TIMEOUT_MS = 30000;

export async function fetchInstagramData(target, type = 'profile') {
  const url =
    `${BACKEND_URL}/fetch` +
    `?target=${encodeURIComponent(target)}` +
    `&type=${encodeURIComponent(type)}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let res;
  try {
    res = await fetch(url, { signal: controller.signal });
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      throw new Error('Scraper backend request timed out (30s)');
    }
    throw new Error(`Failed to reach scraper backend: ${err.message}`);
  }
  clearTimeout(timer);

  let data = null;
  try {
    data = await res.json();
  } catch {
    throw new Error(`Scraper backend returned an invalid response (${res.status})`);
  }

  if (data && data.error) throw new Error(data.error);
  if (!res.ok) throw new Error(`Scraper backend error (${res.status})`);

  return data;
}
