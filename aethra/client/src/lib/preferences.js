const STORAGE_KEY = 'aethra.preferences';

export const DEFAULT_PREFERENCES = {
  theme: 'midnight',
  accent: 'blue',
  reducedMotion: false,
};

const THEMES = ['midnight', 'dark', 'aurora'];
const ACCENTS = ['blue', 'violet', 'cyan', 'rose', 'amber'];

export function normalizePreferences(values = {}) {
  return {
    theme: THEMES.includes(values.theme) ? values.theme : DEFAULT_PREFERENCES.theme,
    accent: ACCENTS.includes(values.accent) ? values.accent : DEFAULT_PREFERENCES.accent,
    reducedMotion: Boolean(values.reducedMotion),
  };
}

/** Apply appearance preferences to the document before React paints. */
export function applyPreferences(values = {}) {
  const preferences = normalizePreferences(values);
  document.documentElement.dataset.theme = preferences.theme;
  document.documentElement.dataset.accent = preferences.accent;
  document.documentElement.classList.toggle('nx-reduced-motion', preferences.reducedMotion);
  return preferences;
}

export function cachePreferences(values = {}) {
  const preferences = normalizePreferences(values);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    /* storage may be disabled; preferences still apply for this session */
  }
  return applyPreferences(preferences);
}

export function readCachedPreferences() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? normalizePreferences(JSON.parse(raw)) : DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function clearCachedPreferences() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* nothing to clear */
  }
  return applyPreferences(DEFAULT_PREFERENCES);
}
