import { useEffect, useState } from 'react';

function useNow(ms = 30000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

function localTime(tz, now) {
  try {
    return new Intl.DateTimeFormat('en-IN', { timeZone: tz, hour: 'numeric', minute: '2-digit', weekday: 'short' }).format(now);
  } catch {
    return null;
  }
}

function ago(epochSec, now) {
  const min = Math.max(0, Math.round((now - epochSec * 1000) / 60000));
  if (min < 1) return 'Updated just now';
  if (min < 60) return `Updated ${min} min ago`;
  const h = Math.round(min / 60);
  return `Updated ${h} hr ago`;
}

function Metric({ label, value, hint }) {
  return (
    <div className="metric">
      <dt>{label}</dt>
      <dd>
        {value}
        {hint && <span className="metric-hint">{hint}</span>}
      </dd>
    </div>
  );
}

function uvLabel(uv) {
  if (uv <= 2) return 'Low';
  if (uv <= 5) return 'Moderate';
  if (uv <= 7) return 'High';
  if (uv <= 10) return 'Very high';
  return 'Extreme';
}

// FR-6: the detailed metrics, one glance below the score.
export default function WeatherCard({ data }) {
  const now = useNow();
  const { location, current } = data;
  const icon = current.condition.icon?.startsWith('//') ? `https:${current.condition.icon}` : current.condition.icon;
  const time = localTime(location.tz_id, now);

  return (
    <section className="card weather-card" aria-labelledby="wx-title">
      <div className="wx-head">
        <div>
          <h2 id="wx-title" className="wx-city">
            {location.name}
          </h2>
          <p className="wx-region">{[location.region, location.country].filter(Boolean).join(', ')}</p>
        </div>
        <p className="wx-time">
          {time && <span>{time} local</span>}
          <span className="wx-updated">{ago(current.last_updated_epoch, now)}</span>
        </p>
      </div>

      <div className="wx-main">
        {icon && (
          <img
            src={icon}
            alt=""
            width="64"
            height="64"
            onError={(e) => {
              e.currentTarget.style.visibility = 'hidden';
            }}
          />
        )}
        <div>
          <p className="wx-temp">
            {Math.round(current.temp_c)}
            <span>°C</span>
          </p>
          <p className="wx-cond">{current.condition.text}</p>
        </div>
      </div>

      <dl className="metrics">
        <Metric label="Feels like" value={`${Math.round(current.feelslike_c)}°C`} />
        <Metric label="Humidity" value={`${current.humidity}%`} />
        <Metric label="Wind" value={`${Math.round(current.wind_kph)} kph`} hint={current.wind_dir} />
        <Metric label="UV index" value={current.uv} hint={uvLabel(current.uv)} />
      </dl>
    </section>
  );
}
