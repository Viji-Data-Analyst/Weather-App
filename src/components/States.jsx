// FR-7: loading, not-found, error and offline screens. No "--" placeholders.

export function Skeleton() {
  return (
    <div className="results" aria-busy="true" aria-label="Loading the Sky Score">
      <div className="card skeleton-card">
        <div className="sk sk-line short" />
        <div className="sk sk-gauge" />
        <div className="sk sk-line" />
        <div className="sk sk-line short" />
      </div>
      <div className="card skeleton-card">
        <div className="sk sk-line short" />
        <div className="sk sk-block" />
        <div className="sk-grid">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="sk sk-tile" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function StateMessage({ emoji, title, children, action }) {
  return (
    <section className="card state" role="status">
      <div className="state-emoji" aria-hidden="true">
        {emoji}
      </div>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </section>
  );
}
