// Browser-only persistence (PRD: no personal data stored server-side).
const LAST_CITY = 'skycred:lastCity';
const LAST_RESULT = 'skycred:lastResult';

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the app still works without it */
  }
}

/** { q, label, chip? } of the last city viewed. */
export const getLastCity = () => read(LAST_CITY);
export const setLastCity = (city) => write(LAST_CITY, city);

/** Last successful response, shown when the user is offline. */
export const getLastResult = () => read(LAST_RESULT);
export const setLastResult = (data) => write(LAST_RESULT, { data, savedAt: Date.now() });
