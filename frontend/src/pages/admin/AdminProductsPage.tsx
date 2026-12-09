import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ApiError, adminProductsApi } from '../../api/client';
import {
  CATEGORY_LABELS,
  type AdminProductResponse,
} from '../../api/types';
import { useAuth } from '../../auth/AuthContext';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { SafeImage } from '../../components/SafeImage';
import { formatUsd, isSoldOut } from '../../lib/format';
import { useDebouncedValue } from '../../lib/useDebouncedValue';
import { useDocumentTitle } from '../../lib/useDocumentTitle';

type LoadStatus = 'loading' | 'ready' | 'error';

const SEARCH_DEBOUNCE_MS = 300;

function isAuthError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 401 || error.status === 403)
  );
}

export function AdminProductsPage() {
  useDocumentTitle('Productos');
  const { session, logout } = useAuth();
  const token = session?.token ?? '';
  const navigate = useNavigate();
  const location = useLocation();
  const flash = (location.state as { flash?: string } | null)?.flash;

  const [search, setSearch] = useState('');
  const [products, setProducts] = useState<AdminProductResponse[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [pendingDelete, setPendingDelete] =
    useState<AdminProductResponse | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(flash ?? null);
  const [reloadKey, setReloadKey] = useState(0);

  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');

    adminProductsApi
      .list(token, debouncedSearch || undefined, controller.signal)
      .then((data) => {
        setProducts(data);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        if (isAuthError(error)) {
          logout();
          navigate('/admin/login', { replace: true });
          return;
        }
        setStatus('error');
      });

    return () => controller.abort();
  }, [token, debouncedSearch, reloadKey, logout, navigate]);

  async function handleConfirmDelete() {
    if (!pendingDelete) return;

    setDeleting(true);
    setActionError(null);

    try {
      await adminProductsApi.remove(token, pendingDelete.id);
      setProducts((current) =>
        current.filter((product) => product.id !== pendingDelete.id),
      );
      setNotice(`Producto "${pendingDelete.name}" eliminado.`);
      setPendingDelete(null);
    } catch (error) {
      if (isAuthError(error)) {
        logout();
        navigate('/admin/login', { replace: true });
        return;
      }
      setActionError(
        error instanceof Error
          ? error.message
          : 'No se pudo eliminar el producto.',
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1 className="admin-page__title">Productos</h1>
          <p className="admin-page__subtitle">
            {status === 'ready'
              ? `${products.length} productos en el catálogo`
              : 'Gestiona el catálogo'}
          </p>
        </div>
        <Link className="button" to="/admin/productos/nuevo">
          Nuevo producto
        </Link>
      </div>

      {notice && (
        <p className="alert alert--success" role="status">
          {notice}
        </p>
      )}
      {actionError && (
        <p className="alert" role="alert">
          {actionError}
        </p>
      )}

      <div className="admin-toolbar" role="search">
        <label className="visually-hidden" htmlFor="admin-search">
          Buscar productos
        </label>
        <div className="search">
          <input
            id="admin-search"
            className="search__input"
            type="search"
            placeholder="Buscar productos..."
            autoComplete="off"
            spellCheck={false}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <svg
            className="search__icon"
            viewBox="0 0 20 20"
            width="20"
            height="20"
            aria-hidden="true"
            focusable="false"
          >
            <circle
              cx="8.5"
              cy="8.5"
              r="5.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            />
            <path
              d="m12.8 12.8 3.7 3.7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {status === 'loading' && (
        <p className="admin-page__status" role="status">
          Cargando productos...
        </p>
      )}

      {status === 'error' && (
        <div className="state" role="alert">
          <h2 className="state__title">No pudimos cargar los productos</h2>
          <p className="state__body">
            Revisa tu conexión e intenta de nuevo.
          </p>
          <button
            className="button"
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            Reintentar
          </button>
        </div>
      )}

      {status === 'ready' && products.length === 0 && (
        <div className="state">
          <h2 className="state__title">Todavía no hay productos</h2>
          <p className="state__body">
            Crea el primero con el botón «Nuevo producto».
          </p>
        </div>
      )}

      {status === 'ready' && products.length > 0 && (
        <div
          className="table-wrapper"
          role="region"
          aria-labelledby="admin-products-caption"
          tabIndex={0}
        >
          <table className="admin-table">
            <caption id="admin-products-caption" className="visually-hidden">
              Productos del catálogo, incluyendo los inactivos
            </caption>
            <thead>
              <tr>
                <th scope="col">Producto</th>
                <th scope="col">Categoría</th>
                <th scope="col">Precio</th>
                <th scope="col">Stock</th>
                <th scope="col">Estado</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const soldOut = isSoldOut(product.quantity);
                const [image] = product.images;

                return (
                  <tr key={product.id}>
                    <th scope="row" className="admin-table__product">
                      {image ? (
                        <SafeImage
                          className="admin-table__thumb"
                          src={image.url}
                          alt=""
                          width={56}
                          height={56}
                          loading="lazy"
                          decoding="async"
                          fallback={
                            <span
                              className="admin-table__thumb admin-table__thumb--empty"
                              aria-hidden="true"
                            />
                          }
                        />
                      ) : (
                        <span
                          className="admin-table__thumb admin-table__thumb--empty"
                          aria-hidden="true"
                        />
                      )}
                      <span>{product.name}</span>
                    </th>
                    <td data-label="Categoría">
                      {CATEGORY_LABELS[product.productCategory]}
                    </td>
                    <td data-label="Precio">{formatUsd(product.price)}</td>
                    <td data-label="Stock">
                      {soldOut ? 'Agotado' : product.quantity}
                    </td>
                    <td data-label="Estado">
                      <span
                        className={`admin-badge ${
                          product.active
                            ? 'admin-badge--active'
                            : 'admin-badge--inactive'
                        }`}
                      >
                        {product.active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td data-label="Acciones">
                      <div className="admin-table__actions">
                        <Link
                          className="button button--ghost button--small"
                          to={`/admin/productos/${product.id}/editar`}
                        >
                          Editar
                        </Link>
                        <button
                          type="button"
                          className="button button--danger button--small"
                          onClick={() => {
                            setActionError(null);
                            setPendingDelete(product);
                          }}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Eliminar producto"
        confirmLabel="Eliminar"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      >
        <p>
          ¿Seguro que quieres eliminar «{pendingDelete?.name}»? Esta acción
          también borra sus imágenes en Cloudinary.
        </p>
      </ConfirmDialog>
    </section>
  );
}
