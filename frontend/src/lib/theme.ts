export type Theme = 'default' | 'deep';

export const THEME_STORAGE_KEY = 'periferiatech:theme';

/** The value stored in `localStorage` and mirrored on `<html data-theme>`. */
export const DEEP_THEME = 'deep';

function isTheme(value: string | null): value is Theme {
  return value === 'default' || value === DEEP_THEME;
}

/**
 * Reads the persisted theme. Storage can be blocked (private mode, site data
 * disabled) and then it throws, so the site falls back to the shipped palette.
 */
export function readStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : 'default';
  } catch {
    return 'default';
  }
}

/** Mirrors the theme on `<html data-theme>`; the shipped theme carries no attribute. */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement;

  if (theme === DEEP_THEME) {
    root.dataset.theme = DEEP_THEME;
    return;
  }

  delete root.dataset.theme;
}

/** Persists the choice, tolerating storage that throws. */
export function persistTheme(theme: Theme): void {
  try {
    if (theme === DEEP_THEME) {
      localStorage.setItem(THEME_STORAGE_KEY, DEEP_THEME);
      return;
    }

    localStorage.removeItem(THEME_STORAGE_KEY);
  } catch {
    // The theme still applies for this page view; it just will not be remembered.
  }
}

export function toggleTheme(theme: Theme): Theme {
  return theme === DEEP_THEME ? 'default' : DEEP_THEME;
}
