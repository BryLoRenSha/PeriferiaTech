import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, productsApi } from '../api/client';
import type { ProductResponse } from '../api/types';
import { ProductDetailPage } from './ProductDetailPage';

vi.mock('../api/client', async () => {
  const actual =
    await vi.importActual<typeof import('../api/client')>('../api/client');
  return {
    ...actual,
    productsApi: { list: vi.fn(), get: vi.fn() },
  };
});

const getMock = vi.mocked(productsApi.get);

const mouse: ProductResponse = {
  id: 1,
  name: 'Mouse VXE Dragonfly R1',
  description: 'Sensor ultraligero de 49 g',
  category: 'RATONES',
  price: 45.9,
  quantity: 12,
  images: ['https://res.cloudinary.com/demo/mouse.webp'],
};

const headset: ProductResponse = {
  id: 4,
  name: 'Headset Gamer Pro 7.1',
  description: 'Sonido envolvente',
  category: 'HEADSETS',
  price: 49.5,
  quantity: 0,
  images: ['https://res.cloudinary.com/demo/headset.webp'],
};

function renderPage(id = '1') {
  return render(
    <MemoryRouter initialEntries={[`/productos/${id}`]}>
      <Routes>
        <Route path="/productos/:id" element={<ProductDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  getMock.mockResolvedValue(mouse);
});

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('ProductDetailPage', () => {
  it('renders the product returned by the public API', async () => {
    renderPage();

    expect(
      await screen.findByRole('heading', { name: 'Mouse VXE Dragonfly R1' }),
    ).toBeInTheDocument();
    const panel = document.querySelector('.detail__panel');
    expect(panel).not.toBeNull();
    expect(within(panel as HTMLElement).getByText(/^ratones$/i)).toBeInTheDocument();
    expect(screen.getByText('$45.90')).toBeInTheDocument();
    expect(screen.getByText('Disponibles: 12 unidades')).toBeInTheDocument();
    expect(getMock).toHaveBeenCalledWith(1, expect.anything());
  });

  it('shows the not-found state when the API answers 404', async () => {
    getMock.mockRejectedValue(new ApiError(404, 'Not Found'));
    renderPage('99');

    expect(
      await screen.findByRole('heading', { name: /producto no disponible/i }),
    ).toBeInTheDocument();
    expect(document.title).toBe('Producto no disponible — PeriferiaTech');
  });

  it('treats a 403 as unavailable because the running API hides its 404 behind it', async () => {
    // SecurityConfig does not permit the Spring error dispatch, so the service's
    // ResponseStatusException(404) is re-filtered through /error and answered
    // 403. Verified live: ids 2, 3, 6 and 9999 answer 403 while 1, 4 and 5 answer
    // 200, and API.md documents 404 for this case.
    getMock.mockRejectedValue(new ApiError(403, 'Forbidden'));
    renderPage('99');

    expect(
      await screen.findByRole('heading', { name: /producto no disponible/i }),
    ).toBeInTheDocument();
    expect(document.title).toBe('Producto no disponible — PeriferiaTech');
  });

  it('disables the purchase action when the product is sold out', async () => {
    getMock.mockResolvedValue(headset);
    renderPage('4');

    const action = await screen.findByRole('button', { name: /sin stock/i });
    expect(action).toBeDisabled();
    expect(screen.getByText('Agotado')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /comprar/i })).not.toBeInTheDocument();
  });

  it('zooms the selected image around the pointer while hovering the gallery', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'Mouse VXE Dragonfly R1' });

    const frame = document.querySelector<HTMLElement>('.gallery__main');
    expect(frame).not.toBeNull();

    vi.spyOn(frame as HTMLElement, 'getBoundingClientRect').mockReturnValue({
      width: 200,
      height: 200,
      top: 0,
      left: 0,
      right: 200,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);

    // jsdom ships no PointerEvent, so fireEvent.pointerMove drops the
    // coordinates; a typed MouseEvent still reaches React's pointermove handler.
    fireEvent(
      frame as HTMLElement,
      new MouseEvent('pointermove', {
        clientX: 150,
        clientY: 50,
        bubbles: true,
      }),
    );

    expect((frame as HTMLElement).style.getPropertyValue('--zoom-x')).toBe('75%');
    expect((frame as HTMLElement).style.getPropertyValue('--zoom-y')).toBe('25%');

    fireEvent.pointerLeave(frame as HTMLElement);

    expect((frame as HTMLElement).style.getPropertyValue('--zoom-x')).toBe('50%');
    expect((frame as HTMLElement).style.getPropertyValue('--zoom-y')).toBe('50%');
  });

  it('links the purchase to WhatsApp when the seller number is configured', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_WHATSAPP_NUMBER', '+57 300 123-4567');
    const { ProductDetailPage: PageWithNumber } = await import(
      './ProductDetailPage'
    );

    render(
      <MemoryRouter initialEntries={['/productos/1']}>
        <Routes>
          <Route path="/productos/:id" element={<PageWithNumber />} />
        </Routes>
      </MemoryRouter>,
    );

    const link = await screen.findByRole('link', { name: /comprar/i });
    expect(link.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/573001234567\?text=/);
    expect(decodeURIComponent(link.getAttribute('href') ?? '')).toContain(
      'me interesa el producto "Mouse VXE Dragonfly R1"',
    );
  });

  it('titles the document with the product name once it loads', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'Mouse VXE Dragonfly R1' });

    expect(document.title).toBe('Mouse VXE Dragonfly R1 — PeriferiaTech');
  });
});
