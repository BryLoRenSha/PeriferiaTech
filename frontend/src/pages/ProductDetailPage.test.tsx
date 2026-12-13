import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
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
    // The title is written by an effect, so it lands with the commit rather than
    // before it: waiting is what makes the assertion see the settled value.
    await waitFor(() =>
      expect(document.title).toBe('Producto no disponible — PeriferiaTech'),
    );
  });

  it('also treats a 403 as unavailable', async () => {
    // The contract says 404 (and the API now answers it). A deployment whose
    // SecurityConfig does not permit the Spring error dispatch re-filters the
    // 404 into a 403, so both must reach the unavailable state.
    getMock.mockRejectedValue(new ApiError(403, 'Forbidden'));
    renderPage('99');

    expect(
      await screen.findByRole('heading', { name: /producto no disponible/i }),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(document.title).toBe('Producto no disponible — PeriferiaTech'),
    );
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

    const link = await screen.findByRole('link', { name: 'Comprar' });
    expect(link.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/573001234567\?text=/);
    expect(link.getAttribute('aria-describedby')).toBe('buy-note');
    expect(
      screen.getByText(
        'Te redirigimos a un chat de WhatsApp para coordinar la compra.',
      ),
    ).toBeTruthy();
    expect(decodeURIComponent(link.getAttribute('href') ?? '')).toContain(
      'me interesa el producto "Mouse VXE Dragonfly R1"',
    );
  });

  it('renders the description formatting instead of one flat paragraph', async () => {
    getMock.mockResolvedValue({
      ...mouse,
      description:
        '## Especificaciones\n**Sensor** PAW3395\n\n> Garantía de 6 meses\n- Peso 49 g',
    });
    renderPage();
    await screen.findByRole('heading', { name: 'Mouse VXE Dragonfly R1' });

    const desc = document.querySelector<HTMLElement>('.detail__desc');
    expect(desc).not.toBeNull();
    expect(desc?.querySelector('h2')?.textContent).toBe('Especificaciones');
    expect(desc?.querySelector('strong')?.textContent).toBe('Sensor');
    expect(desc?.querySelector('blockquote')?.textContent).toContain(
      'Garantía de 6 meses',
    );
    expect(desc?.querySelectorAll('li')).toHaveLength(1);
    expect(desc?.textContent).not.toContain('##');
    expect(desc?.textContent).not.toContain('**');
  });

  it('keeps the line breaks of a multi-line description', async () => {
    getMock.mockResolvedValue({
      ...mouse,
      description: 'Peso: 49 g\nSensor: PAW3395',
    });
    renderPage();
    await screen.findByRole('heading', { name: 'Mouse VXE Dragonfly R1' });

    const paragraph = document.querySelector<HTMLElement>('.detail__desc p');
    expect(paragraph?.textContent).toBe('Peso: 49 g\nSensor: PAW3395');
  });

  it('titles the document with the product name once it loads', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'Mouse VXE Dragonfly R1' });

    await waitFor(() =>
      expect(document.title).toBe('Mouse VXE Dragonfly R1 — PeriferiaTech'),
    );
  });
});
