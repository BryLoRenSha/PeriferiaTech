import { useEffect, useState } from 'react';
import {
  THEME_STORAGE_KEY,
  applyTheme,
  persistTheme,
  readStoredTheme,
  toggleTheme,
  type Theme,
} from '../../lib/theme';

/**
 * Two-state switch between the shipped palette and the deeper near-black one.
 * The icon carries the state visually; `aria-pressed` and the hidden action
 * text carry it for assistive tech.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(readStoredTheme);
  const isDeep = theme === 'deep';
  const action = isDeep
    ? 'Desactivar modo oscuro profundo'
    : 'Activar modo oscuro profundo';

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
      setTheme(readStoredTheme());
    }

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  function handleToggle() {
    const next = toggleTheme(theme);
    applyTheme(next);
    persistTheme(next);
    setTheme(next);
  }

  return (
    <button
      type="button"
      className="button button--ghost button--small theme-toggle"
      onClick={handleToggle}
      aria-pressed={isDeep}
      title={isDeep ? 'Volver al tema original' : 'Modo oscuro profundo'}
    >
      <svg
        className="theme-toggle__icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
      </svg>
      <span className="visually-hidden">{action}</span>
    </button>
  );
}
