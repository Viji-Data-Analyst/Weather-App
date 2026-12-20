// GET /api/weather?q=<city | lat,lon | id:123>
// Proxies WeatherAPI current.json so the API key never reaches the browser.
// Successful responses are cached at Vercel's edge for 10 minutes.
import { getParams, send, weatherApi } from './_lib.js';

export default async function handler(req, res) {
  const q = (getParams(req).get('q') || '').trim();
  if (!q || q.length > 100) return send(res, 400, { error: 'bad_request' });

  const { status, body } = await weatherApi('/current.json', { q, aqi: 'no' });
  const cache = status === 200 ? 'public, s-maxage=600, stale-while-revalidate=120' : undefined;
  send(res, status, body, cache);
}
