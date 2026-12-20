// Popular cities (FR-2). Coordinates avoid look-alike city names abroad.
export const POPULAR_CITIES = [
  { key: 'bengaluru', label: 'Bengaluru', q: '12.97,77.59' },
  { key: 'mumbai', label: 'Mumbai', q: '19.08,72.88' },
  { key: 'delhi', label: 'Delhi', q: '28.61,77.21' },
  { key: 'chennai', label: 'Chennai', q: '13.08,80.27' },
  { key: 'hyderabad', label: 'Hyderabad', q: '17.39,78.49' },
  { key: 'kolkata', label: 'Kolkata', q: '22.57,88.36' },
];

export const DEFAULT_CITY = POPULAR_CITIES[0];

// Release plan switches. v1 = FR-1..FR-7 only; set these to false to ship
// exactly the v1 scope, then turn them on for v1.1.
export const IS_DEMO = import.meta.env.VITE_DEMO === '1';

export const FEATURES = {
  carryTip: true, // FR-8
  scoreFactors: true, // FR-9
  shareCard: !IS_DEMO, // FR-10 (the demo host blocks downloads and sharing)
  developerPanel: true, // FR-11
};
