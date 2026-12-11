import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  THEME_STORAGE_KEY,
  applyTheme,
  persistTheme,
  readStoredTheme,
  toggleTheme,
} from './theme';

function resetTheme() {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
}

describe('theme', () => {
  beforeEach(resetTheme);
  afterEach(() => {
    vi.restoreAllMocks();
    resetTheme();
  });

  it('defaults to the shipped theme when nothing is stored', () => {
    expect(readStoredTheme()).toBe('default');
  });

  it('ignores an unknown stored value', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'banana');

    expect(readStoredTheme()).toBe('default');
  });

  it('applies the deep theme on the root element and removes it again', () => {
    applyTheme('deep');
    expect(document.documentElement.dataset.theme).toBe('deep');

    applyTheme('default');
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  it('persists the deep theme and clears the key for the shipped theme', () => {
    persistTheme('deep');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('deep');

    persistTheme('default');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it('reads back a persisted deep theme', () => {
    persistTheme('deep');

    expect(readStoredTheme()).toBe('deep');
  });

  it('toggles between the two themes', () => {
    expect(toggleTheme('default')).toBe('deep');
    expect(toggleTheme('deep')).toBe('default');
  });

  it('survives storage that throws, falling back to the shipped theme', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });

    expect(() => persistTheme('deep')).not.toThrow();
    expect(readStoredTheme()).toBe('default');
  });
});
