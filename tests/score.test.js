import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeSkyScore, bandFor, carryTip, precipitationType } from '../src/lib/score.js';

const base = { feelslike_c: 24, humidity: 50, wind_kph: 10, uv: 3, condition: { code: 1000, text: 'Sunny' } };

test('PRD example: Bengaluru scores 834, Excellent', () => {
  const r = computeSkyScore({ feelslike_c: 26, humidity: 72, wind_kph: 12, uv: 7, condition: { code: 1003, text: 'Partly cloudy' } });
  assert.equal(r.score, 834);
  assert.equal(r.band.label, 'Excellent');
});

test('perfect conditions score 900', () => {
  assert.equal(computeSkyScore(base).score, 900);
});

test('each factor respects its maximum deduction', () => {
  const r = computeSkyScore({ feelslike_c: 48, humidity: 100, wind_kph: 90, uv: 12, condition: { code: 1276 } });
  const d = Object.fromEntries(r.factors.map((f) => [f.key, f.deduction]));
  assert.deepEqual(d, { feels: 200, precip: 250, humidity: 90, wind: 80, uv: 80 });
  assert.equal(r.score, 300); // 900 - 700 = 200, floored at 300
});

test('cold side of feels-like range is penalised', () => {
  assert.equal(computeSkyScore({ ...base, feelslike_c: 15 }).score, 900 - 75);
});

test('precipitation types', () => {
  assert.equal(precipitationType({ code: 1183 }), 'light');
  assert.equal(precipitationType({ code: 1195 }), 'rain');
  assert.equal(precipitationType({ code: 1087 }), 'thunder');
  assert.equal(precipitationType({ code: 1000 }), 'none');
  assert.equal(precipitationType({ text: 'Light drizzle' }), 'light');
});

test('band boundaries', () => {
  assert.equal(bandFor(900).label, 'Excellent');
  assert.equal(bandFor(750).label, 'Excellent');
  assert.equal(bandFor(749).label, 'Good');
  assert.equal(bandFor(650).label, 'Good');
  assert.equal(bandFor(649).label, 'Fair');
  assert.equal(bandFor(550).label, 'Fair');
  assert.equal(bandFor(549).label, 'Poor');
  assert.equal(bandFor(300).label, 'Poor');
});

test('carry tip rules', () => {
  assert.match(carryTip({ ...base, condition: { code: 1183 } }).text, /umbrella/);
  assert.match(carryTip({ ...base, uv: 6 }).text, /Sunscreen/);
  assert.match(carryTip({ ...base, feelslike_c: 10 }).text, /jacket/);
});
