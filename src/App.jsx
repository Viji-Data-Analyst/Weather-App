import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import SearchBar from './components/SearchBar.jsx';
import CityChips from './components/CityChips.jsx';
import ScorePanel from './components/ScorePanel.jsx';
import WeatherCard from './components/WeatherCard.jsx';
import ScoreFactors from './components/ScoreFactors.jsx';
import DevPanel from './components/DevPanel.jsx';
import { Skeleton, StateMessage } from './components/States.jsx';
import { DEFAULT_CITY, FEATURES, IS_DEMO } from './config.js';
import { fetchWeather } from './lib/api.js';
import { computeSkyScore } from './lib/score.js';
import { getLastCity, getLastResult, setLastCity, setLastResult } from './lib/storage.js';
import { track } from './lib/analytics.js';

const fmtTime = (ms) => new Date(ms).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });

function getPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('unsupported'));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve(`${p.coords.latitude.toFixed(2)},${p.coords.longitude.toFixed(2)}`),
      reject,
      { timeout: 8000, maximumAge: 10 * 60 * 1000 },
    );
  });
}

export default function App() {
  // status: 'loading' | 'ready' | 'not_found' | 'error' | 'offline'
  const [view, setView] = useState({ status: 'loading' });
  const [active, setActive] = useState(null); // { q, label, chip?, source }
  const [usingGeo, setUsingGeo] = useState(false);
  const [toast, setToast] = useState(null);
  const reqId = useRef(0);

  const showToast = useCallback((msg) => {
    setToast({ msg, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const load = useCallback(async (city, source) => {
    const id = ++reqId.current;
    setActive({ ...city, source });
    setUsingGeo(source === 'geo');
    setView({ status: 'loading' });

    try {
      const data = await fetchWeather(city.q);
      if (id !== reqId.current) return;
      const result = computeSkyScore(data.current);
      setView({ status: 'ready', data, result });
      setLastCity({ q: city.q, label: city.label, chip: city.chip || null, geo: source === 'geo' });
      setLastResult(data);
      if (source === 'search') track('city_searched', { query_length: (city.typed || city.q).length, result_found: 'yes' });
      track('score_viewed', { city: data.location.name, score: result.score, band: result.band.label, source });
    } catch (err) {
      if (id !== reqId.current) return;
      const type = err.type || 'api';
      if (source === 'search' && type === 'not_found') {
        track('city_searched', { query_length: (city.typed || city.q).length, result_found: 'no' });
      }
      if (type === 'offline') {
        const cached = getLastResult();
        track('error_shown', { type: 'offline' });
        if (cached?.data?.current) {
          const last = getLastCity();
          if (last) setActive({ ...last, source: last.geo ? 'geo' : 'return' });
          setView({ status: 'ready', data: cached.data, result: computeSkyScore(cached.data.current), offlineAt: cached.savedAt });
        } else {
          setView({ status: 'offline' });
        }
        return;
      }
      track('error_shown', { type: type === 'not_found' ? 'not found' : 'API' });
      setView({ status: type === 'not_found' ? 'not_found' : 'error', query: city.typed || city.label });
    }
  }, []);

  // FR-3: return visits load the last city; first visit asks for location,
  // and falls back to Bengaluru silently if denied.
  useEffect(() => {
    const last = getLastCity();
    if (last?.q) {
      load(last, 'return');
      if (last.geo) setUsingGeo(true);
      return;
    }
    getPosition()
      .then((q) => load({ q, label: 'Your location' }, 'geo'))
      .catch(() => load({ q: DEFAULT_CITY.q, label: DEFAULT_CITY.label, chip: DEFAULT_CITY.key }, 'default'));
  }, [load]);

  // Reload once the connection comes back.
  useEffect(() => {
    const onOnline = () => {
      if (active && (view.status === 'offline' || view.offlineAt)) load(active, active.source);
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [active, view, load]);

  const useMyLocation = async () => {
    try {
      const q = await getPosition();
      load({ q, label: 'Your location' }, 'geo');
    } catch {
      showToast('Location is turned off for this site in your browser');
    }
  };

  const pickChip = (c) => {
    track('popular_city_tapped', { city: c.label });
    load({ q: c.q, label: c.label, chip: c.key }, 'chip');
  };

  const retry = () => active && load(active, active.source);

  const renderContent = () => {
    switch (view.status) {
      case 'loading':
        return <Skeleton />;
      case 'not_found':
        return (
          <StateMessage emoji="🔭" title="City not found">
            We couldn't find “{view.query}”. Check the spelling, try a nearby city, or tap a popular city above.
          </StateMessage>
        );
      case 'error':
        return (
          <StateMessage
            emoji="🌫️"
            title="The sky's server is cloudy"
            action={
              <button type="button" className="btn-primary" onClick={retry}>
                Retry
              </button>
            }
          >
            We couldn't reach the weather service just now. Give it a moment and try again.
          </StateMessage>
        );
      case 'offline':
        return (
          <StateMessage
            emoji="📡"
            title="You're offline"
            action={
              <button type="button" className="btn-primary" onClick={retry}>
                Try again
              </button>
            }
          >
            Connect to the internet to check the sky's score.
          </StateMessage>
        );
      default:
        return (
          <>
            {view.offlineAt && (
              <div className="banner" role="status">
                <span aria-hidden="true">📡</span> Offline, showing data from {fmtTime(view.offlineAt)}
              </div>
            )}
            <div className="results">
              <ScorePanel data={view.data} result={view.result} onToast={showToast} />
              <WeatherCard data={view.data} />
            </div>
            {FEATURES.scoreFactors && <ScoreFactors result={view.result} />}
            {FEATURES.developerPanel && <DevPanel data={view.data} onToast={showToast} />}
          </>
        );
    }
  };

  return (
    <div className="app">
      <Header />
      {IS_DEMO && (
        <p className="demo-note">
          Demo with sample weather for six Indian cities. Search “error” or a made-up city to see the error screens.
        </p>
      )}
      <main>
        <section className="hero">
          <h1>
            Check the sky's <em>score</em> before you step out
          </h1>
          <p className="hero-sub">One number from 300 to 900 for right-now weather. Higher is better.</p>
          <SearchBar onSearch={(c) => load(c, 'search')} />
          <div className="hero-row">
            <CityChips activeKey={active?.chip} onPick={pickChip} />
            {!usingGeo && (
              <button type="button" className="link" onClick={useMyLocation}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="currentColor" />
                </svg>
                Use my location
              </button>
            )}
          </div>
        </section>
        {renderContent()}
      </main>
      <footer className="footer">
        <p>
          Powered by{' '}
          <a href="https://www.weatherapi.com/" target="_blank" rel="noopener noreferrer" title="Free Weather API">
            WeatherAPI.com
          </a>
        </p>
        <p>Not a real credit score, just vibes. Not affiliated with any bank, bureau or credit app.</p>
      </footer>
      <div className="toast-region" aria-live="polite">
        {toast && (
          <div className="toast" key={toast.id}>
            {toast.msg}
          </div>
        )}
      </div>
    </div>
  );
}
