import { useState } from 'react';
import ScoreGauge from './ScoreGauge.jsx';
import { FEATURES } from '../config.js';
import { carryTip } from '../lib/score.js';
import { drawShareCard, shareOrDownload } from '../lib/shareCard.js';
import { track } from '../lib/analytics.js';

export default function ScorePanel({ data, result, onToast }) {
  const { location, current } = data;
  const { score, band } = result;
  const tip = carryTip(current);
  const [busy, setBusy] = useState(false);

  const share = async () => {
    setBusy(true);
    try {
      const blob = await drawShareCard({
        city: location.name,
        score,
        band,
        condition: current.condition.text,
        temp: current.temp_c,
      });
      const method = await shareOrDownload(
        blob,
        `skycred-${location.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`,
        `${location.name}'s Sky Score today: ${score} (${band.label}) ${band.emoji}`,
      );
      track('share_tapped', { city: location.name, score, method });
      if (method === 'download') onToast('Score card downloaded');
    } catch {
      onToast("Couldn't create the share card");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card score-card" aria-labelledby="score-title">
      <h2 id="score-title" className="card-kicker">
        Sky Score · {location.name}
      </h2>
      <ScoreGauge score={score} band={band} />
      <p className="mood">{band.mood}</p>

      {FEATURES.carryTip && (
        <p className="tip">
          <span aria-hidden="true">{tip.emoji}</span> {tip.text}
        </p>
      )}

      <p className="disclaimer">Not a real credit score, just vibes.</p>

      {FEATURES.shareCard && (
        <button type="button" className="btn-secondary share-btn" onClick={share} disabled={busy}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {busy ? 'Making your card…' : 'Share my sky'}
        </button>
      )}
    </section>
  );
}
