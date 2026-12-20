// Analytics events from the PRD. Events go to window.dataLayer (works with
// Google Tag Manager / GA4) and are also dispatched as a DOM event so any
// other tool can listen: window.addEventListener('skycred:track', e => ...).

export function track(event, props = {}) {
  const payload = { event, ...props, ts: Date.now() };
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(payload);
    window.dispatchEvent(new CustomEvent('skycred:track', { detail: payload }));
    if (import.meta.env.DEV) console.debug('[track]', event, props);
  } catch {
    /* never let analytics break the app */
  }
}
