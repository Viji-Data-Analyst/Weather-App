// FR-9: "What's affecting your score", one row per factor with its deduction.
export default function ScoreFactors({ result }) {
  const sorted = [...result.factors].sort((a, b) => b.deduction - a.deduction);
  const total = sorted.reduce((s, f) => s + f.deduction, 0);

  return (
    <section className="card factors" aria-labelledby="factors-title">
      <div className="factors-head">
        <h2 id="factors-title">What's affecting your score</h2>
        <p>
          Starts at 900 · <strong>−{total}</strong> today
        </p>
      </div>
      <ul>
        {sorted.map((f) => {
          const ok = f.deduction === 0;
          const severity = ok ? 'ok' : f.deduction / f.max >= 0.6 ? 'high' : f.deduction / f.max >= 0.25 ? 'mid' : 'low';
          return (
            <li key={f.key} className={`factor factor-${severity}`}>
              <div className="factor-text">
                <span className="factor-label">{f.label}</span>
                <span className="factor-value">
                  {f.value} <span className="factor-range">· comfy: {f.comfortable}</span>
                </span>
              </div>
              <div className="factor-bar" aria-hidden="true">
                <span style={{ width: `${(f.deduction / f.max) * 100}%` }} />
              </div>
              <span className="factor-points">{ok ? 'On point' : `−${f.deduction}`}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
