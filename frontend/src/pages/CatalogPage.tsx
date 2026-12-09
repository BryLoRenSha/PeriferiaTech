import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productsApi } from '../api/client';
import type { CategoryFilter, ProductResponse } from '../api/types';
import { Header } from '../components/Header';
import { ProductCard } from '../components/ProductCard';
import { SkeletonGrid } from '../components/SkeletonGrid';
import { useDebouncedValue } from '../lib/useDebouncedValue';
import { useDocumentTitle } from '../lib/useDocumentTitle';

type LoadStatus = 'loading' | 'ready' | 'error';

const SEARCH_DEBOUNCE_MS = 300;

function readCategory(value: string | null): CategoryFilter {
  return value === 'TECLADOS' ||
    value === 'RATONES' ||
    value === 'AUDIFONOS' ||
    value === 'HEADSETS'
    ? value
    : 'TODOS';
}

export function CatalogPage() {
  useDocumentTitle();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get('q') ?? '');
  const [category, setCategory] = useState<CategoryFilter>(() =>
    readCategory(searchParams.get('categoria')),
  );
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [reloadKey, setReloadKey] = useState(0);

  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    const next = new URLSearchParams();
    if (search.trim()) next.set('q', search.trim());
    if (category !== 'TODOS') next.set('categoria', category);
    setSearchParams(next, { replace: true });
  }, [search, category, setSearchParams]);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');

    productsApi
      .list(debouncedSearch || undefined, controller.signal)
      .then((data) => {
        setProducts(data);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        setStatus('error');
      });

    return () => controller.abort();
  }, [debouncedSearch, reloadKey]);

  const visibleProducts = useMemo(
    () =>
      category === 'TODOS'
        ? products
        : products.filter((product) => product.category === category),
    [products, category],
  );

  return (
    <>
      <Header
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
      />

      <main className="catalog-page">
        <div className="catalog-page__inner">
          <div className="catalog-page__heading">
            <h1 className="catalog-page__title">Catálogo de Periféricos</h1>
            <p className="visually-hidden" aria-live="polite">
              {status === 'ready'
                ? `${visibleProducts.length} productos disponibles`
                : ''}
            </p>
          </div>

          {status === 'loading' && <SkeletonGrid />}

          {status === 'error' && (
            <div className="state" role="alert">
              <h2 className="state__title">No pudimos cargar el catálogo</h2>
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

          {status === 'ready' && visibleProducts.length === 0 && (
            <div className="state">
              <h2 className="state__title">No encontramos periféricos</h2>
              <p className="state__body">
                Prueba con otro nombre o cambia la categoría.
              </p>
            </div>
          )}

          {status === 'ready' && visibleProducts.length > 0 && (
            <ul className="product-grid">
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </ul>
          )}
        </div>
      </main>
    </>
  );
}
