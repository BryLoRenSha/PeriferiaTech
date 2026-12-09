import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../../auth/AuthContext';
import { AdminProductFormPage } from './AdminProductFormPage';
import type { AdminProductResponse } from '../../api/types';
import { ADMIN_TOKEN } from '../../test/token';

const session = {
  username: 'admin',
  email: 'admin@periferiatech.com',
  token: ADMIN_TOKEN,
};

const existing: AdminProductResponse = {
  id: 5,
  name: 'Mouse Logitech G Pro X',
  description: 'Mouse inalambrico ultraligero',
  price: 52.5,
  quantity: 3,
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
};

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ 'content-type': 'application/json' }),
    json: async () => body,
  } as Response;
}

function makeFiles(count: number) {
  return Array.from({ length: count }, (_, index) => {
    return new File(['bytes'], `photo-${index + 1}.jpg`, { type: 'image/jpeg' });
  });
}

function renderAt(path: string) {
  render(
    <AuthProvider initialSession={session}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/admin/productos" element={<p>Lista de productos</p>} />
          <Route path="/admin/productos/nuevo" element={<AdminProductFormPage />} />
          <Route
            path="/admin/productos/:id/editar"
            element={<AdminProductFormPage />}
          />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('AdminProductFormPage', () => {
  it('marks the first invalid field and moves focus there', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse([])));
    renderAt('/admin/productos/nuevo');

    await user.click(screen.getByRole('button', { name: 'Guardar producto' }));

    expect(
      await screen.findByText('El nombre del producto es obligatorio.'),
    ).toBeInTheDocument();
    const name = screen.getByLabelText('Nombre');
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveFocus();
  });

  it('requires between 4 and 6 images before saving', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init?: RequestInit) => {
        if (init?.method === 'POST' && String(url).endsWith('/api/admin/products')) {
          return jsonResponse({ id: 10 }, 201);
        }
        return jsonResponse([]);
      }),
    );
    renderAt('/admin/productos/nuevo');

    await user.type(screen.getByLabelText('Nombre'), 'Mouse Test');
    await user.type(screen.getByLabelText('Descripción'), 'Descripcion de prueba');
    await user.type(screen.getByLabelText('Precio (USD)'), '45.9');
    await user.type(screen.getByLabelText('Cantidad'), '10');
    await user.click(screen.getByRole('button', { name: 'Guardar producto' }));

    expect(
      await screen.findByText('El producto debe tener entre 4 y 6 imágenes.'),
    ).toBeInTheDocument();
  });

  it('uploads images and creates the product with the returned urls', async () => {
    const user = userEvent.setup();
    let uploads = 0;
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      const target = String(url);
      if (target.endsWith('/api/admin/image')) {
        uploads += 1;
        return jsonResponse({
          url: `https://img/${uploads}.jpg`,
          publicId: `products/${uploads}`,
        });
      }
      if (init?.method === 'POST' && target.endsWith('/api/admin/products')) {
        return jsonResponse({ id: 10 }, 201);
      }
      return jsonResponse([]);
    });
    vi.stubGlobal('fetch', fetchMock);
    renderAt('/admin/productos/nuevo');

    await user.type(screen.getByLabelText('Nombre'), 'Mouse Test');
    await user.type(screen.getByLabelText('Descripción'), 'Descripcion de prueba');
    await user.selectOptions(screen.getByLabelText('Categoría'), 'RATONES');
    await user.type(screen.getByLabelText('Precio (USD)'), '45.9');
    await user.type(screen.getByLabelText('Cantidad'), '10');
    await user.upload(screen.getByLabelText('Subir imágenes'), makeFiles(4));

    expect(await screen.findByText('4 de 6 imágenes')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Guardar producto' }));

    expect(await screen.findByText('Lista de productos')).toBeInTheDocument();

    const createCall = fetchMock.mock.calls.find(
      ([, init]) =>
        init?.method === 'POST' && String(init?.body).includes('Mouse Test'),
    );
    expect(createCall).toBeDefined();
    const payload = JSON.parse(String(createCall?.[1]?.body));
    expect(payload).toMatchObject({
      name: 'Mouse Test',
      category: 'RATONES',
      price: 45.9,
      quantity: 10,
      active: true,
    });
    expect(payload.images).toHaveLength(4);
    expect(payload.images[0]).toEqual({
      url: 'https://img/1.jpg',
      publicId: 'products/1',
    });
  });

  it('preloads an existing product and updates it with PUT', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      if (init?.method === 'PUT') return jsonResponse({ id: 5 });
      return jsonResponse([existing]);
    });
    vi.stubGlobal('fetch', fetchMock);
    renderAt('/admin/productos/5/editar');

    const name = await screen.findByLabelText('Nombre');
    await waitFor(() => expect(name).toHaveValue('Mouse Logitech G Pro X'));

    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(await screen.findByText('Lista de productos')).toBeInTheDocument();
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        'http://localhost:8080/api/admin/products/5',
        expect.objectContaining({ method: 'PUT' }),
      );
    });
  });

  it('titles the document for the create form', () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse([])));
    renderAt('/admin/productos/nuevo');

    expect(document.title).toBe('Nuevo producto — PeriferiaTech');
  });

  it('titles the document for the edit form', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse([existing])),
    );
    renderAt('/admin/productos/5/editar');

    expect(document.title).toBe('Editar producto — PeriferiaTech');
  });
});
