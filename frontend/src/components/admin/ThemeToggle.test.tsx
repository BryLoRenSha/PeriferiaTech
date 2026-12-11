import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { THEME_STORAGE_KEY } from '../../lib/theme';
import { ThemeToggle } from './ThemeToggle';

function resetTheme() {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
}

describe('ThemeToggle', () => {
  beforeEach(resetTheme);
  afterEach(resetTheme);

  it('starts unpressed with the shipped theme', () => {
    render(<ThemeToggle />);

    expect(
      screen.getByRole('button', { name: /activar modo oscuro profundo/i }),
    ).toHaveAttribute('aria-pressed', 'false');
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  it('applies and persists the deep theme on press', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    await user.click(
      screen.getByRole('button', { name: /activar modo oscuro profundo/i }),
    );

    expect(document.documentElement.dataset.theme).toBe('deep');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('deep');
    expect(
      screen.getByRole('button', { name: /desactivar modo oscuro profundo/i }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('restores the shipped theme and clears storage on a second press', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);
    const toggle = () =>
      screen.getByRole('button', { name: /modo oscuro profundo/i });

    await user.click(toggle());
    await user.click(toggle());

    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(toggle()).toHaveAttribute('aria-pressed', 'false');
  });

  it('starts pressed and re-applies a stored deep theme', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'deep');

    render(<ThemeToggle />);

    expect(
      screen.getByRole('button', { name: /desactivar modo oscuro profundo/i }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.dataset.theme).toBe('deep');
  });
});
