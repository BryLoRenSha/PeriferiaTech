import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../../auth/AuthContext';
import { AdminProductsPage } from './AdminProductsPage';
import type { AdminProductResponse } from '../../api/types';
import { ADMIN_TOKEN } from '../../test/token';

const session = {
  username: 'admin',
  email: 'admin@periferiatech.com',
  token: ADMIN_TOKEN,
};

const products: AdminProductResponse[] = [
  {
    id: 1,
    name: 'Mouse VXE Dragonfly R1',
    description: 'Sensor PAW3395 ultraligero',
    price: 45.9,
    quantity: 12,
    active: true,
    productCategory: 'RATONES',
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    images: [
      { url: 'https://img/1.jpg', publicId: 'products/1' },
      { url: 'https://img/2.jpg', publicId: 'products/2' },
      { url: 'https://img/3.jpg', publicId: 'products/3' },
      { url: 'https://img/4.jpg', publicId: 'products/4' },
    ],
  },
  {
    id: 2,
    name: 'Teclado Redragon Kumara',
    description: 'TKL compacto',
    price: 49.9,
    quantity: 0,
    active: false,
    productCategory: 'TECLADOS',
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    images: [
      { url: 'https://img/5.jpg', publicId: 'products/5' },
      { url: 'https://img/6.jpg', publicId: 'products/6' },
      { url: 'https://img/7.jpg', publicId: 'products/7' },
      { url: 'https://img/8.jpg', publicId: 'products/8' },
    ],
  },
];

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ 'content-type': 'application/json' }),
    json: async () => body,
  } as Response;
}

function emptyResponse() {
  return {
    ok: true,
    status: 200,
    headers: new Headers(),
    json: async () => {
      throw new SyntaxError('Unexpected end of JSON input');
    },
  } as unknown as Response;
}

function renderPage() {
  render(
    <AuthProvider initialSession={session}>
      <MemoryRouter initialEntries={['/admin/productos']}>
        <Routes>
          <Route path="/admin/productos" element={<AdminProductsPage />} />
          <Route path="/admin/productos/nuevo" element={<p>Nuevo producto</p>} />
          <Route path="/admin/productos/:id/editar" element={<p>Editar producto</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('AdminProductsPage', () => {
  it('lists active and inactive products with their state', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(products)));
    renderPage();

    expect(await screen.findByText('Mouse VXE Dragonfly R1')).toBeInTheDocument();
    expect(screen.getByText('Teclado Redragon Kumara')).toBeInTheDocument();
    expect(screen.getByText('Activo')).toBeInTheDocument();
    expect(screen.getByText('Inactivo')).toBeInTheDocument();
    expect(screen.getByText('Agotado')).toBeInTheDocument();
  });

  it('deletes a product after confirming in the dialog', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      if (init?.method === 'DELETE') return emptyResponse();
      return jsonResponse(products);
    });
    vi.stubGlobal('fetch', fetchMock);
    renderPage();

    await screen.findByText('Mouse VXE Dragonfly R1');

    const row = screen.getByText('Mouse VXE Dragonfly R1').closest('tr');
    expect(row).not.toBeNull();

    await user.click(within(row as HTMLElement).getByRole('button', { name: 'Eliminar' }));

    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Eliminar' }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        'http://localhost:8080/api/admin/products/1',
        expect.objectContaining({ method: 'DELETE' }),
      );
    });
    await waitFor(() => {
      expect(screen.queryByText('Mouse VXE Dragonfly R1')).not.toBeInTheDocument();
    });
  });

  it('replaces a thumbnail that cannot be loaded with the placeholder tile', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(products)));
    renderPage();

    const name = await screen.findByText('Mouse VXE Dragonfly R1');
    const row = name.closest('tr') as HTMLElement;
    const thumb = row.querySelector<HTMLImageElement>('img.admin-table__thumb');
    expect(thumb).not.toBeNull();

    fireEvent.error(thumb as HTMLImageElement);

    expect(row.querySelector('img.admin-table__thumb')).toBeNull();
    expect(row.querySelector('.admin-table__thumb--empty')).not.toBeNull();
  });

  it('titles the document with the products title', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(products)));
    renderPage();

    await screen.findByText('Mouse VXE Dragonfly R1');

    expect(document.title).toBe('Productos — PeriferiaTech');
  });
});
