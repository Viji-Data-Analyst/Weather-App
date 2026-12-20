import { useState } from 'react';
import { track } from '../lib/analytics.js';

// FR-11: collapsed by default; formatted / raw toggle; copy with a toast.
export default function DevPanel({ data, onToast }) {
  const [view, setView] = useState('formatted');
  const text = view === 'formatted' ? JSON.stringify(data, null, 2) : JSON.stringify(data);

  const copy = async () => {
    let copied = 'no';
    try {
      await navigator.clipboard.writeText(text);
      copied = 'yes';
      onToast('Copied');
    } catch {
      onToast("Couldn't copy. Select the text instead");
    }
    track('json_toggled', { view, copied });
  };

  const switchView = (v) => {
    setView(v);
    track('json_toggled', { view: v, copied: 'no' });
  };

  return (
    <details className="card dev">
      <summary>
        <span>For developers</span>
        <span className="dev-sub">WeatherAPI current.json response</span>
      </summary>
      <div className="dev-bar">
        <div className="seg" role="group" aria-label="JSON view">
          {['formatted', 'raw'].map((v) => (
            <button key={v} type="button" aria-pressed={view === v} className={view === v ? 'on' : ''} onClick={() => switchView(v)}>
              {v === 'formatted' ? 'Formatted' : 'Raw'}
            </button>
          ))}
        </div>
        <button type="button" className="btn-secondary small" onClick={copy}>
          Copy JSON
        </button>
      </div>
      <pre className={`json json-${view}`} tabIndex={0}>
        {text}
      </pre>
    </details>
  );
}
