import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { ThemeToggle } from '../ThemeToggle';

export function AdminLayout() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <Link className="brand" to="/" aria-label="PeriferiaTech, ir al catálogo">
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__name">
            Periferia<span className="brand__accent">Tech</span>
          </span>
        </Link>
        <span className="admin-topbar__label">Panel de administración</span>
        <div className="admin-topbar__session">
          {session && (
            <span className="admin-topbar__user">{session.username}</span>
          )}
          <Link className="admin-topbar__link" to="/">
            Ver catálogo
          </Link>
          <ThemeToggle />
          <button
            type="button"
            className="button button--ghost button--small"
            onClick={handleLogout}
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <div className="admin-body">
        <nav className="admin-nav" aria-label="Secciones del panel">
          <NavLink
            className={({ isActive }) =>
              `admin-nav__link${isActive ? ' admin-nav__link--active' : ''}`
            }
            to="/admin/productos"
          >
            Productos
          </NavLink>
        </nav>

        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
