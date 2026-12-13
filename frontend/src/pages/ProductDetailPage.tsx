import { useEffect, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiError, productsApi } from '../api/client';
import { CATEGORY_LABELS, type ProductResponse } from '../api/types';
import { Header } from '../components/Header';
import { DescriptionMarkdown } from '../lib/markdown';
import { formatStock, formatUsd, isSoldOut } from '../lib/format';
import { WHATSAPP_NUMBER, buildPurchaseMessage, buildWhatsAppUrl } from '../lib/whatsapp';
import { useDocumentTitle } from '../lib/useDocumentTitle';

type DetailStatus = 'loading' | 'ready' | 'notfound' | 'error';

/**
 * Points the zoom at the pointer so hovering magnifies exactly what is under the
 * cursor. Custom properties inherit into the image, which owns the scale.
 */
function trackZoom(event: ReactPointerEvent<HTMLDivElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  event.currentTarget.style.setProperty(
    '--zoom-x',
    `${((event.clientX - rect.left) / rect.width) * 100}%`,
  );
  event.currentTarget.style.setProperty(
    '--zoom-y',
    `${((event.clientY - rect.top) / rect.height) * 100}%`,
  );
}

function resetZoom(event: ReactPointerEvent<HTMLDivElement>) {
  event.currentTarget.style.setProperty('--zoom-x', '50%');
  event.currentTarget.style.setProperty('--zoom-y', '50%');
}

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const productId = Number(id);
  const [product, setProduct] = useState<ProductResponse | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [status, setStatus] = useState<DetailStatus>('loading');
  const [reloadKey, setReloadKey] = useState(0);

  useDocumentTitle(
    status === 'notfound' ? 'Producto no disponible' : product?.name,
  );

  useEffect(() => {
    if (!Number.isInteger(productId) || productId <= 0) {
      setStatus('notfound');
      return;
    }

    const controller = new AbortController();
    setStatus('loading');

    productsApi
      .get(productId, controller.signal)
      .then((data) => {
        setProduct(data);
        setActiveImage(0);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        // A missing or inactive product is "not available". The contract says
        // 404; 403 is kept because a deployment whose SecurityConfig does not
        // permit the Spring error dispatch re-filters the 404 into a 403, and on
        // an unauthenticated read endpoint a 403 can only mean "not visible".
        setStatus(
          error instanceof ApiError &&
            (error.status === 404 || error.status === 403)
            ? 'notfound'
            : 'error',
        );
      });

    return () => controller.abort();
  }, [productId, reloadKey]);

  const whatsappUrl =
    product && !isSoldOut(product.quantity)
      ? buildWhatsAppUrl(
          WHATSAPP_NUMBER,
          buildPurchaseMessage(product.name, product.price),
        )
      : null;
  const soldOut = product ? isSoldOut(product.quantity) : false;

  return (
    <>
      <Header />

      <main className="detail">
        <Link className="back-link" to="/">
          <span aria-hidden="true">←</span> Volver al catálogo
        </Link>

        {status === 'loading' && (
          <p className="detail__status" role="status">
            Cargando producto...
          </p>
        )}

        {status === 'notfound' && (
          <div className="state">
            <h1 className="state__title">Producto no disponible</h1>
            <p className="state__body">
              Este periférico no existe o ya no está a la venta.
            </p>
            <Link className="button" to="/">
              Ver el catálogo
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div className="state" role="alert">
            <h1 className="state__title">No pudimos cargar el producto</h1>
            <p className="state__body">Revisa tu conexión e intenta de nuevo.</p>
            <button
              className="button"
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              Reintentar
            </button>
          </div>
        )}

        {status === 'ready' && product && (
          <div
            className={`detail__layout${
              product.images.length > 1 ? '' : ' detail__layout--single'
            }${soldOut ? ' detail__layout--soldout' : ''}`}
          >
            <div className="gallery">
              {product.images.length > 1 && (
                <ul className="gallery__thumbs">
                  {product.images.map((image, index) => (
                    <li key={image}>
                      <button
                        type="button"
                        className="gallery__thumb"
                        aria-pressed={index === activeImage}
                        aria-label={`Ver imagen ${index + 1} de ${product.name}`}
                        onClick={() => setActiveImage(index)}
                      >
                        <img src={image} alt="" loading="lazy" decoding="async" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div
                className="gallery__main"
                onPointerMove={trackZoom}
                onPointerLeave={resetZoom}
                data-zoom={product.images.length > 0 ? 'true' : 'false'}
              >
                <img
                  src={product.images[activeImage] ?? product.images[0]}
                  alt={product.name}
                  width={720}
                  height={720}
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
            </div>

            <div className="detail__panel">
              <span className="badge badge--category">
                {CATEGORY_LABELS[product.category]}
              </span>

              <h1 className="detail__title">{product.name}</h1>
              <DescriptionMarkdown
                text={product.description}
                className="detail__desc"
              />

              <p className={`detail__price${soldOut ? ' detail__price--muted' : ''}`}>
                <span>{formatUsd(product.price)}</span>
                <span className="detail__price-currency">USD</span>
              </p>

              <p className={`detail__stock${soldOut ? ' detail__stock--soldout' : ''}`}>
                {formatStock(product.quantity)}
              </p>

              {whatsappUrl ? (
                <div className="buy">
                  <a
                    className="buy-button"
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-describedby="buy-note"
                  >
                    Comprar
                  </a>
                  <p className="buy__note" id="buy-note">
                    Te redirigimos a un chat de WhatsApp para coordinar la compra.
                  </p>
                </div>
              ) : (
                <button className="buy-button" type="button" disabled>
                  {soldOut ? 'Sin stock' : 'Comprar'}
                </button>
              )}

              {!soldOut && !whatsappUrl && import.meta.env.DEV && (
                <p className="detail__hint">
                  Configura <code>VITE_WHATSAPP_NUMBER</code> para habilitar la
                  compra por WhatsApp.
                </p>
              )}
            </div>
          </div>
        )}
      </main>
    </>
  );
}
