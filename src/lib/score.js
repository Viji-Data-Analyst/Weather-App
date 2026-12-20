// Sky Score engine (PRD: "Sky Score formula", FR-4, FR-5, FR-8, FR-9).
// Every city starts at 900, loses points for each factor outside its
// comfortable range, and never drops below 300.

export const MAX_SCORE = 900;
export const MIN_SCORE = 300;

export const BANDS = [
  { key: 'excellent', label: 'Excellent', min: 750, emoji: '😎', mood: 'Perfect day to step out' },
  { key: 'good', label: 'Good', min: 650, emoji: '🙂', mood: 'Good to go' },
  { key: 'fair', label: 'Fair', min: 550, emoji: '😐', mood: 'Go, but come prepared' },
  { key: 'poor', label: 'Poor', min: 300, emoji: '😬', mood: 'Stay in if you can' },
];

// WeatherAPI condition codes, grouped by how much they cost the score.
const THUNDER = new Set([1087, 1273, 1276, 1279, 1282]);
const LIGHT = new Set([
  1063, 1066, 1069, 1072, 1150, 1153, 1168, 1180, 1183, 1198, 1204, 1210, 1213, 1240, 1249, 1255, 1261,
]);
const HEAVY = new Set([
  1114, 1117, 1171, 1186, 1189, 1192, 1195, 1201, 1207, 1216, 1219, 1222, 1225, 1237, 1243, 1246, 1252,
  1258, 1264,
]);

/** Returns 'none' | 'light' | 'rain' | 'thunder' for a WeatherAPI condition. */
export function precipitationType(condition = {}) {
  const code = Number(condition.code);
  if (THUNDER.has(code)) return 'thunder';
  if (HEAVY.has(code)) return 'rain';
  if (LIGHT.has(code)) return 'light';
  const text = String(condition.text || '').toLowerCase();
  if (text.includes('thunder')) return 'thunder';
  if (/heavy|torrential|moderate rain|blizzard/.test(text)) return 'rain';
  if (/drizzle|rain|shower|sleet|snow/.test(text)) return 'light';
  return 'none';
}

const PRECIP = {
  none: { deduction: 0, label: 'No rain' },
  light: { deduction: 100, label: 'Drizzle or light rain' },
  rain: { deduction: 150, label: 'Rain' },
  thunder: { deduction: 250, label: 'Thunderstorm' },
};

const round = (n) => Math.round(n);
const cap = (n, max) => Math.min(max, Math.max(0, round(n)));

/**
 * Computes the score breakdown from a WeatherAPI `current` object.
 * Returns { score, band, factors: [{ key, label, value, comfortable, deduction, max }] }.
 */
export function computeSkyScore(current) {
  const feels = Number(current.feelslike_c);
  const humidity = Number(current.humidity);
  const wind = Number(current.wind_kph);
  const uv = Number(current.uv);
  const precip = precipitationType(current.condition);

  const feelsOut = feels < 20 ? 20 - feels : feels > 28 ? feels - 28 : 0;

  const factors = [
    {
      key: 'feels',
      label: 'Feels-like temperature',
      value: `${round(feels)}°C`,
      comfortable: '20–28 °C',
      deduction: cap(feelsOut * 15, 200),
      max: 200,
    },
    {
      key: 'precip',
      label: 'Rain and storms',
      value: PRECIP[precip].label,
      comfortable: 'No precipitation',
      deduction: PRECIP[precip].deduction,
      max: 250,
    },
    {
      key: 'humidity',
      label: 'Humidity',
      value: `${round(humidity)}%`,
      comfortable: '60% or less',
      deduction: cap((humidity - 60) * 3, 90),
      max: 90,
    },
    {
      key: 'wind',
      label: 'Wind',
      value: `${round(wind)} kph`,
      comfortable: '20 kph or less',
      deduction: cap((wind - 20) * 4, 80),
      max: 80,
    },
    {
      key: 'uv',
      label: 'UV index',
      value: `${uv}`,
      comfortable: '5 or less',
      deduction: cap((uv - 5) * 15, 80),
      max: 80,
    },
  ];

  const total = factors.reduce((sum, f) => sum + f.deduction, 0);
  const score = Math.max(MIN_SCORE, MAX_SCORE - total);
  return { score, band: bandFor(score), factors, precip };
}

export function bandFor(score) {
  return BANDS.find((b) => score >= b.min) || BANDS[BANDS.length - 1];
}

/** One rule-based "what to carry" line (FR-8). Highest-priority rule wins. */
export function carryTip(current) {
  const precip = precipitationType(current.condition);
  const feels = Number(current.feelslike_c);
  if (precip === 'thunder') return { emoji: '⛈️', text: 'Thunderstorm about. Stay under cover and carry an umbrella' };
  if (precip !== 'none') return { emoji: '☂️', text: 'Carry an umbrella' };
  if (Number(current.uv) >= 6) return { emoji: '🧴', text: 'Sunscreen on, and grab sunglasses' };
  if (feels >= 35) return { emoji: '💧', text: "It's a scorcher. Carry water" };
  if (feels < 15) return { emoji: '🧥', text: 'Grab a jacket' };
  if (Number(current.wind_kph) > 35) return { emoji: '💨', text: "Windy out there. Hold on to your hat" };
  if (Number(current.humidity) > 80) return { emoji: '👕', text: 'Sticky out. Wear something light' };
  return { emoji: '✨', text: 'Nothing extra needed. Enjoy!' };
}
