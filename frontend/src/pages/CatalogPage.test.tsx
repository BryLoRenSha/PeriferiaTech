import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CatalogPage } from './CatalogPage';
import { productsApi } from '../api/client';
import type { ProductResponse } from '../api/types';

vi.mock('../api/client', () => ({
  productsApi: { list: vi.fn(), get: vi.fn() },
}));

const listMock = vi.mocked(productsApi.list);

const mouse: ProductResponse = {
  id: 1,
  name: 'Mouse VXE Dragonfly R1',
  description: 'Sensor ultraligero',
  category: 'RATONES',
  price: 45.9,
  quantity: 12,
  images: ['https://res.cloudinary.com/demo/mouse.webp'],
};

const keyboard: ProductResponse = {
  id: 2,
  name: 'Teclado Mecánico K552',
  description: 'Switches Red',
  category: 'TECLADOS',
  price: 59.99,
  quantity: 0,
  images: ['https://res.cloudinary.com/demo/keyboard.webp'],
};

function renderPage() {
  return render(
    <MemoryRouter>
      <CatalogPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  listMock.mockResolvedValue([mouse, keyboard]);
});

afterEach(() => {
  vi.clearAllMocks();
  vi.useRealTimers();
});

describe('CatalogPage', () => {
  it('renders the products returned by the public API', async () => {
    renderPage();

    expect(await screen.findByText('Mouse VXE Dragonfly R1')).toBeInTheDocument();
    expect(screen.getByText('Teclado Mecánico K552')).toBeInTheDocument();
  });

  it('filters the grid by category on the client', async () => {
    renderPage();
    await screen.findByText('Mouse VXE Dragonfly R1');

    fireEvent.change(screen.getByLabelText(/filtrar por categoría/i), {
      target: { value: 'TECLADOS' },
    });

    expect(screen.getByText('Teclado Mecánico K552')).toBeInTheDocument();
    expect(
      screen.queryByText('Mouse VXE Dragonfly R1'),
    ).not.toBeInTheDocument();
  });

  it('debounces the name search before querying the API again', async () => {
    renderPage();
    await screen.findByText('Mouse VXE Dragonfly R1');
    listMock.mockClear();

    fireEvent.change(screen.getByLabelText(/buscar periféricos/i), {
      target: { value: 'mouse' },
    });

    expect(listMock).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(listMock).toHaveBeenCalledWith('mouse', expect.anything()),
    );
  });

  it('shows an empty state when nothing matches', async () => {
    listMock.mockResolvedValue([]);
    renderPage();

    expect(await screen.findByText(/no encontramos periféricos/i)).toBeInTheDocument();
  });

  it('shows an error state with a retry action', async () => {
    listMock.mockRejectedValueOnce(new Error('offline'));
    listMock.mockResolvedValue([mouse]);
    renderPage();

    const retry = await screen.findByRole('button', { name: /reintentar/i });
    fireEvent.click(retry);

    await waitFor(() =>
      expect(screen.getByText('Mouse VXE Dragonfly R1')).toBeInTheDocument(),
    );
  });

  it('titles the document with the catalog title', async () => {
    renderPage();
    await screen.findByText('Mouse VXE Dragonfly R1');

    await waitFor(() =>
      expect(document.title).toBe('PeriferiaTech — Catálogo de Periféricos'),
    );
  });
});
