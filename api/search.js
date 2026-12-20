// GET /api/search?q=<at least 2 characters>
// Proxies WeatherAPI search.json for autocomplete. Cached for a day.
import { getParams, send, weatherApi } from './_lib.js';

export default async function handler(req, res) {
  const q = (getParams(req).get('q') || '').trim();
  if (q.length < 2 || q.length > 100) return send(res, 200, []);

  const { status, body } = await weatherApi('/search.json', { q });
  if (status !== 200) return send(res, status, body);

  const results = (Array.isArray(body) ? body : []).slice(0, 8).map((p) => ({
    id: p.id,
    name: p.name,
    region: p.region,
    country: p.country,
  }));
  send(res, 200, results, 'public, s-maxage=86400, stale-while-revalidate=3600');
}
