import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../../auth/AuthContext';
import { LoginPage } from './LoginPage';
import { ADMIN_TOKEN, USER_TOKEN } from '../../test/token';

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ 'content-type': 'application/json' }),
    json: async () => body,
  } as Response;
}

function renderLogin() {
  render(
    <AuthProvider initialSession={null}>
      <MemoryRouter initialEntries={['/admin/login']}>
        <Routes>
          <Route path="/admin/login" element={<LoginPage />} />
          <Route path="/admin/productos" element={<p>Panel de productos</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('LoginPage', () => {
  it('renders an accessible sign-in form', () => {
    renderLogin();

    expect(screen.getByLabelText('Usuario')).toHaveAttribute(
      'autocomplete',
      'username',
    );
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute(
      'autocomplete',
      'current-password',
    );
    expect(
      screen.getByRole('button', { name: 'Mostrar contraseña' }),
    ).toHaveAttribute('aria-pressed', 'false');
  });

  it('unmasks the password with the toggle', async () => {
    const user = userEvent.setup();
    renderLogin();

    const password = screen.getByLabelText('Contraseña');
    expect(password).toHaveAttribute('type', 'password');

    await user.click(
      screen.getByRole('button', { name: 'Mostrar contraseña' }),
    );

    expect(password).toHaveAttribute('type', 'text');
    expect(
      screen.getByRole('button', { name: 'Ocultar contraseña' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('signs in an admin and navigates to the panel', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({
          username: 'admin',
          email: 'admin@periferiatech.com',
          token: ADMIN_TOKEN,
        }),
      ),
    );
    renderLogin();

    await user.type(screen.getByLabelText('Usuario'), 'admin');
    await user.type(screen.getByLabelText('Contraseña'), 'Admin1234');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(await screen.findByText('Panel de productos')).toBeInTheDocument();
  });

  it('shows a friendly message on wrong credentials', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          jsonResponse({ message: 'Bad credentials' }, 401),
        ),
    );
    renderLogin();

    await user.type(screen.getByLabelText('Usuario'), 'admin');
    await user.type(screen.getByLabelText('Contraseña'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(
      await screen.findByText('Usuario o contraseña incorrectos.'),
    ).toBeInTheDocument();
  });

  it('explains missing fields without calling the API', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    renderLogin();

    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(await screen.findByText('Ingresa tu usuario.')).toBeInTheDocument();
    const username = screen.getByLabelText('Usuario');
    expect(username).toHaveAttribute('aria-invalid', 'true');
    expect(username).toHaveFocus();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects a valid non-admin account', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({
          username: 'buyer',
          email: 'buyer@example.com',
          token: USER_TOKEN,
        }),
      ),
    );
    renderLogin();

    await user.type(screen.getByLabelText('Usuario'), 'buyer');
    await user.type(screen.getByLabelText('Contraseña'), 'Buyer1234');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(
      await screen.findByText('Esta cuenta no tiene permisos de administrador.'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Panel de productos')).not.toBeInTheDocument();
  });

  it('treats a 403 with an empty body as invalid credentials', async () => {
    // The contract says 401 (and the API now answers it). A deployment that does
    // not permit the Spring error dispatch reports the same failure as 403 with
    // no body to read.
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 403,
        headers: new Headers(),
        json: async () => {
          throw new Error('empty body');
        },
      } as unknown as Response),
    );
    renderLogin();

    await user.type(screen.getByLabelText('Usuario'), 'admin3');
    await user.type(screen.getByLabelText('Contraseña'), 'mal');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(
      await screen.findByText('Usuario o contraseña incorrectos.'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Request failed/)).not.toBeInTheDocument();
    expect(screen.queryByText(/configuración del backend/)).not.toBeInTheDocument();
  });

  it('explains an unreachable backend instead of leaking a fetch error', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new TypeError('Failed to fetch')),
    );
    renderLogin();

    await user.type(screen.getByLabelText('Usuario'), 'admin');
    await user.type(screen.getByLabelText('Contraseña'), 'Admin1234');
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    expect(
      await screen.findByText(
        'No se pudo conectar con el servidor. Revisa que el backend esté en marcha.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText('Failed to fetch')).not.toBeInTheDocument();
  });

  it('titles the document with the login title', () => {
    renderLogin();

    expect(document.title).toBe('Iniciar sesión — PeriferiaTech');
  });
});
