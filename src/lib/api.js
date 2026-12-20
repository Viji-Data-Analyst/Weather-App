// Client calls to our own serverless functions (never to WeatherAPI directly).
import { mockCurrent, mockSearch } from '../../api/_mock.js';

// `npm run build:demo` sets VITE_DEMO=1: the app then runs on the bundled
// sample data with no server, for previews. Normal builds strip this code.
const DEMO = import.meta.env.VITE_DEMO === '1';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export class WeatherError extends Error {
  constructor(type) {
    super(type);
    this.type = type; // 'not_found' | 'api' | 'offline'
  }
}

export async function fetchWeather(q) {
  // Lower-casing keeps edge-cache keys consistent ("Mumbai" and "mumbai").
  const query = q.trim().toLowerCase();
  if (DEMO) {
    await wait(450);
    const { status, body } = mockCurrent(query);
    if (status === 200) return body;
    throw new WeatherError(body.error === 'not_found' ? 'not_found' : 'api');
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new WeatherError('offline');
  let res;
  try {
    res = await fetch(`/api/weather?q=${encodeURIComponent(query)}`);
  } catch {
    throw new WeatherError(navigator.onLine === false ? 'offline' : 'api');
  }
  const body = await res.json().catch(() => ({}));
  if (res.ok && body?.current) return body;
  throw new WeatherError(body?.error === 'not_found' ? 'not_found' : 'api');
}

export async function searchCities(q, signal) {
  if (DEMO) return mockSearch(q.trim().toLowerCase()).body;
  const res = await fetch(`/api/search?q=${encodeURIComponent(q.trim().toLowerCase())}`, { signal });
  if (!res.ok) return [];
  return res.json();
}
