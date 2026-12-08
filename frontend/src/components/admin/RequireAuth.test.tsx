import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../../auth/AuthContext';
import { RequireAuth } from './RequireAuth';
import { ADMIN_TOKEN } from '../../test/token';

function renderAt(path: string, session: { username: string; email: string; token: string } | null) {
  return render(
    <AuthProvider initialSession={session}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<RequireAuth />}>
            <Route path="/admin/productos" element={<p>Panel protegido</p>} />
          </Route>
          <Route path="/admin/login" element={<p>Formulario de acceso</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe('RequireAuth', () => {
  it('renders the protected route for an authenticated session', () => {
    renderAt('/admin/productos', {
      username: 'admin',
      email: 'admin@periferiatech.com',
      token: ADMIN_TOKEN,
    });

    expect(screen.getByText('Panel protegido')).toBeInTheDocument();
  });

  it('redirects to the login page without a session', () => {
    renderAt('/admin/productos', null);

    expect(screen.getByText('Formulario de acceso')).toBeInTheDocument();
  });
});
