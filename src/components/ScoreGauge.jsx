import { useEffect, useState } from 'react';

// FR-4: semicircle gauge, 300 to 900, with the number in large type.
// The score and band are also exposed as text for screen readers.
const R = 100;
const ARC = `M ${120 - R} 120 A ${R} ${R} 0 0 1 ${120 + R} 120`;

function point(score, radius) {
  const a = Math.PI * (1 - (score - 300) / 600);
  return [120 + radius * Math.cos(a), 120 - radius * Math.sin(a)];
}

export default function ScoreGauge({ score, band }) {
  const [shown, setShown] = useState(300);

  // Count up for a bit of delight; respects reduced motion.
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return setShown(score);
    let raf;
    const start = performance.now();
    const from = 300;
    const step = (t) => {
      const p = Math.min(1, (t - start) / 900);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(from + (score - from) * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const frac = Math.max(0.005, (shown - 300) / 600);
  const [kx, ky] = point(shown, R);

  return (
    <div className="gauge" role="img" aria-label={`Sky Score ${score} out of 900, ${band.label}`}>
      <svg viewBox="0 0 240 140" aria-hidden="true">
        <path d={ARC} className="gauge-track" pathLength="100" />
        <path
          d={ARC}
          className="gauge-fill"
          pathLength="100"
          style={{ stroke: `var(--${band.key})`, strokeDasharray: `${frac * 100} 100` }}
        />
        {[550, 650, 750].map((s) => {
          const [x1, y1] = point(s, R - 16);
          const [x2, y2] = point(s, R - 22);
          return <line key={s} x1={x1} y1={y1} x2={x2} y2={y2} className="gauge-tick" />;
        })}
        <circle cx={kx} cy={ky} r="7" className="gauge-knob" style={{ fill: `var(--${band.key})` }} />
        <text x="22" y="137" className="gauge-min">300</text>
        <text x="218" y="137" className="gauge-max" textAnchor="end">900</text>
      </svg>
      <div className="gauge-value">
        <span className="score-number">{shown}</span>
        <span className="score-band" style={{ color: `var(--${band.key})` }}>
          <span aria-hidden="true">{band.emoji}</span> {band.label}
        </span>
      </div>
    </div>
  );
}
