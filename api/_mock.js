// Offline sample data, used only when WEATHER_MOCK=1 (local development).
// Shaped like WeatherAPI's current.json and search.json responses.

const CITIES = {
  bengaluru: { name: 'Bengaluru', region: 'Karnataka', lat: 12.97, lon: 77.59, temp: 25, feels: 26, hum: 72, wind: 12, uv: 7, code: 1003, text: 'Partly cloudy', icon: 116 },
  mumbai: { name: 'Mumbai', region: 'Maharashtra', lat: 19.08, lon: 72.88, temp: 29, feels: 31, hum: 78, wind: 18, uv: 4, code: 1183, text: 'Light rain', icon: 296 },
  delhi: { name: 'New Delhi', region: 'Delhi', lat: 28.61, lon: 77.21, temp: 12, feels: 11, hum: 55, wind: 8, uv: 3, code: 1135, text: 'Fog', icon: 248 },
  chennai: { name: 'Chennai', region: 'Tamil Nadu', lat: 13.08, lon: 80.27, temp: 31, feels: 35, hum: 74, wind: 16, uv: 8, code: 1000, text: 'Sunny', icon: 113 },
  hyderabad: { name: 'Hyderabad', region: 'Telangana', lat: 17.39, lon: 78.49, temp: 27, feels: 28, hum: 48, wind: 14, uv: 6, code: 1000, text: 'Sunny', icon: 113 },
  kolkata: { name: 'Kolkata', region: 'West Bengal', lat: 22.57, lon: 88.36, temp: 27, feels: 30, hum: 88, wind: 26, uv: 2, code: 1276, text: 'Moderate or heavy rain with thunder', icon: 389 },
};

const ALIASES = { bangalore: 'bengaluru', 'new delhi': 'delhi', bombay: 'mumbai', madras: 'chennai', calcutta: 'kolkata' };

function findCity(q) {
  const s = String(q || '').toLowerCase().trim();
  if (s.startsWith('id:')) return Object.values(CITIES)[Number(s.slice(3)) - 1];
  const ll = s.match(/^(-?\d+(\.\d+)?),\s*(-?\d+(\.\d+)?)$/);
  if (ll) {
    const [lat, lon] = [Number(ll[1]), Number(ll[3])];
    return Object.values(CITIES).reduce((best, c) =>
      Math.hypot(c.lat - lat, c.lon - lon) < Math.hypot(best.lat - lat, best.lon - lon) ? c : best);
  }
  const key = s.split(',')[0].trim();
  return CITIES[ALIASES[key] || key];
}

export function mockCurrent(q) {
  if (String(q).toLowerCase() === 'error') return { status: 503, body: { error: 'rate_limit' } };
  const c = findCity(q);
  if (!c) return { status: 404, body: { error: 'not_found' } };

  const nowEpoch = Math.floor(Date.now() / 1000);
  const day = c.icon === 248 ? 'night' : 'day';
  return {
    status: 200,
    body: {
      location: {
        name: c.name, region: c.region, country: 'India', lat: c.lat, lon: c.lon,
        tz_id: 'Asia/Kolkata', localtime_epoch: nowEpoch, localtime: '',
      },
      current: {
        last_updated_epoch: nowEpoch - 4 * 60,
        temp_c: c.temp, temp_f: +(c.temp * 1.8 + 32).toFixed(1),
        is_day: day === 'day' ? 1 : 0,
        condition: { text: c.text, icon: `//cdn.weatherapi.com/weather/64x64/${day}/${c.icon}.png`, code: c.code },
        wind_kph: c.wind, wind_mph: +(c.wind / 1.609).toFixed(1), wind_dir: 'WSW',
        humidity: c.hum, cloud: 40,
        feelslike_c: c.feels, feelslike_f: +(c.feels * 1.8 + 32).toFixed(1),
        uv: c.uv, precip_mm: c.code === 1000 || c.code === 1003 ? 0 : 1.2,
      },
    },
  };
}

export function mockSearch(q) {
  const s = String(q || '').toLowerCase();
  const list = Object.values(CITIES)
    .map((c, i) => ({ id: i + 1, name: c.name, region: c.region, country: 'India', url: c.name.toLowerCase() }))
    .filter((c) => c.name.toLowerCase().includes(s) || c.region.toLowerCase().includes(s));
  return { status: 200, body: list };
}
