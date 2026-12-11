import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { THEME_STORAGE_KEY } from '../lib/theme';
import { Header } from './Header';

function resetTheme() {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
}

function renderHeader() {
  return render(
    <MemoryRouter>
      <Header />
    </MemoryRouter>,
  );
}

describe('Header', () => {
  beforeEach(resetTheme);
  afterEach(resetTheme);

  it('exposes the theme switch among the catalog controls', () => {
    renderHeader();

    const toggle = screen.getByRole('button', {
      name: /activar modo oscuro profundo/i,
    });

    expect(toggle).toBeInTheDocument();
    expect(toggle.closest('.site-header__inner')).not.toBeNull();
    // Sits at the right edge, immediately after the search box.
    expect(toggle.previousElementSibling).toHaveClass('search');
  });

  it('switches the whole site to the deep theme from the catalog', async () => {
    const user = userEvent.setup();
    renderHeader();

    await user.click(
      screen.getByRole('button', { name: /activar modo oscuro profundo/i }),
    );

    expect(document.documentElement.dataset.theme).toBe('deep');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('deep');
  });
});
