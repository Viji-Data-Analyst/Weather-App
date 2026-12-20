import { POPULAR_CITIES } from '../config.js';

// FR-2: six one-tap chips; the active city is highlighted.
export default function CityChips({ activeKey, onPick }) {
  return (
    <nav className="chips" aria-label="Popular cities">
      {POPULAR_CITIES.map((c) => (
        <button
          key={c.key}
          type="button"
          className={`chip${activeKey === c.key ? ' chip-active' : ''}`}
          aria-pressed={activeKey === c.key}
          onClick={() => onPick(c)}
        >
          {c.label}
        </button>
      ))}
    </nav>
  );
}
