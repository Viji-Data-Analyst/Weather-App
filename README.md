# SkyCred

A credit score for the sky. SkyCred turns a city's live weather into one **Sky Score from 300 to 900**, with a band (Poor to Excellent), a mood and a tip on what to carry, so you can decide in one glance whether to step out.

*Not a real credit score, just vibes.*

## What's built

| PRD item | Status |
|---|---|
| FR-1 City search: suggestions after 2 characters, 300 ms debounce, keyboard navigation, "City not found" | ✅ |
| FR-2 Six popular-city chips, active one highlighted | ✅ |
| FR-3 First visit asks for location, falls back to Bengaluru; return visits load the last city | ✅ |
| FR-4 Sky Score gauge (300–900) | ✅ |
| FR-5 Band and mood | ✅ |
| FR-6 Weather card with local time and "updated X min ago" | ✅ |
| FR-7 Loading, not-found, API error / rate-limit and offline states | ✅ |
| FR-8 Carry tip | ✅ (feature flag) |
| FR-9 "What's affecting your score" factor list | ✅ (feature flag) |
| FR-10 Share card (1080×1350 PNG, Web Share API or download) | ✅ (feature flag) |
| FR-11 Developer panel, collapsed, formatted / raw, copy toast | ✅ (feature flag) |
| FR-12 Units, FR-13 AQI | v2, not built |

P1 features are on by default. To ship exactly the v1 scope, set them to `false` in `src/config.js` (`FEATURES`).

## Tech

- **Vite + React** front end, no UI framework.
- **Vercel serverless functions** in `/api` proxy WeatherAPI.com, so the API key never reaches the browser:
  - `GET /api/weather?q=...` → `current.json`, edge-cached for 10 minutes (`s-maxage=600`)
  - `GET /api/search?q=...` → `search.json`, edge-cached for a day
- **Sky Score engine** in `src/lib/score.js`, with unit tests in `tests/`.
- **Analytics**: every PRD event (`score_viewed`, `city_searched`, `popular_city_tapped`, `share_tapped`, `json_toggled`, `error_shown`) is pushed to `window.dataLayer`. Add a Google Tag Manager / GA4 snippet to `index.html` to collect them.
- Last city and last result are kept in `localStorage` only. Nothing is stored server-side.

## Run locally

```bash
npm install
cp .env.example .env        # then put your WeatherAPI key in .env
npm run dev                 # http://localhost:5173
```

No key yet? `npm run dev:mock` runs on built-in sample data for the six popular cities. Search for `error` to see the API-error screen, or for a made-up city to see "City not found".

```bash
npm test                    # Sky Score formula tests
npm run build               # production build to dist/
```

## Deploy to Vercel

1. Push this folder to the GitHub repo.
2. In Vercel: **Add New → Project → import the repo**. The Vite preset is detected automatically.
3. Under **Settings → Environment Variables**, add `WEATHERAPI_KEY` with your key (Production and Preview).
4. Deploy. Every push to `main` redeploys.

## Sky Score formula

Start at 900, subtract each deduction, floor at 300.

| Factor | Comfortable | Deduction | Max |
|---|---|---|---|
| Feels-like temperature | 20–28 °C | 15 per °C outside | 200 |
| Rain and storms | none | drizzle / light 100, rain 150, thunder 250 | 250 |
| Humidity | ≤ 60% | 3 per point above | 90 |
| Wind | ≤ 20 kph | 4 per kph above | 80 |
| UV index | ≤ 5 | 15 per point above | 80 |

Bands: Excellent 750–900 · Good 650–749 · Fair 550–649 · Poor 300–549.
Rain type comes from WeatherAPI condition codes. Light snow and sleet count as light, and heavy snow counts as rain.

## Project layout

```
api/            serverless functions (weather, search) + mock data
src/lib/        score engine, API client, storage, analytics, share card
src/components/ UI pieces
src/config.js   popular cities + feature flags
tests/          node:test unit tests
```
