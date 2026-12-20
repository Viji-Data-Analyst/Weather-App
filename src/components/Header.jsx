export function Logo({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7CC4FF" />
          <stop offset="1" stopColor="#3DDC97" />
        </linearGradient>
      </defs>
      <path
        d="M11 30h19a7 7 0 0 0 0-14 10 10 0 0 0-19 2.5A6 6 0 0 0 11 30z"
        fill="none"
        stroke="url(#lg)"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M14 26a7 7 0 0 1 13 0" fill="none" stroke="#FFC857" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M20.5 26l3-4" stroke="#E8ECF8" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export default function Header() {
  return (
    <header className="header">
      <a className="brand" href="/" aria-label="SkyCred home">
        <Logo />
        <span className="wordmark">SkyCred</span>
      </a>
      <span className="live">
        <span className="live-dot" aria-hidden="true" />
        Live weather
      </span>
    </header>
  );
}
