// Shared helpers for the serverless functions. Files starting with "_" are
// not exposed as routes by Vercel.
import { mockCurrent, mockSearch } from './_mock.js';

const BASE = 'https://api.weatherapi.com/v1';

export function getParams(req) {
  return new URL(req.url, 'http://localhost').searchParams;
}

export function send(res, status, body, cacheControl) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cacheControl || 'no-store');
  res.end(JSON.stringify(body));
}

const useMock = () => process.env.WEATHER_MOCK === '1';

/**
 * Calls WeatherAPI.com and maps its errors to the app's error types.
 * Returns { status, body }.
 */
export async function weatherApi(path, params) {
  if (useMock()) {
    return path === '/search.json' ? mockSearch(params.q) : mockCurrent(params.q);
  }

  const key = process.env.WEATHERAPI_KEY;
  if (!key) {
    return { status: 500, body: { error: 'config', message: 'WEATHERAPI_KEY is not set' } };
  }

  const url = new URL(BASE + path);
  url.searchParams.set('key', key);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  let r;
  try {
    r = await fetch(url, { signal: AbortSignal.timeout(8000) });
  } catch {
    return { status: 502, body: { error: 'api' } };
  }

  const data = await r.json().catch(() => null);
  if (r.ok) return { status: 200, body: data };

  const code = data?.error?.code;
  // 1006: no location found matching parameter q
  if (code === 1006) return { status: 404, body: { error: 'not_found' } };
  // 429 / quota exceeded / key disabled
  if (r.status === 429 || [2006, 2007, 2008, 2009].includes(code)) {
    return { status: 503, body: { error: 'rate_limit' } };
  }
  return { status: 502, body: { error: 'api' } };
}
