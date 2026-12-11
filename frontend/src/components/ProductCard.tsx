import { Link } from 'react-router-dom';
import { CATEGORY_LABELS, type ProductResponse } from '../api/types';
import { formatUsd, isSoldOut } from '../lib/format';
import { descriptionToPlainText } from '../lib/markdown';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: ProductResponse;
}

export function ProductCard({ product }: ProductCardProps) {
  const soldOut = isSoldOut(product.quantity);
  const [primaryImage] = product.images;

  return (
    <li className="card-item">
      <article className={`card${soldOut ? ' card--soldout' : ''}`}>
        <div className="card__badges">
          <span className="badge badge--category">
            {CATEGORY_LABELS[product.category]}
          </span>
          {soldOut && <span className="badge badge--stock">Agotado</span>}
        </div>

        {primaryImage ? (
          <SafeImage
            className="card__media"
            src={primaryImage}
            alt={product.name}
            width={400}
            height={400}
            decoding="async"
            fetchPriority="high"
            fallback={
              <div className="card__media card__media--empty" aria-hidden="true" />
            }
          />
        ) : (
          <div className="card__media card__media--empty" aria-hidden="true" />
        )}

        <h2 className="card__title">
          <Link className="card__link" to={`/productos/${product.id}`}>
            {product.name}
          </Link>
        </h2>

        <p className="card__desc">{descriptionToPlainText(product.description)}</p>

        <div className="card__footer">
          <p className="card__price">
            <span className="card__price-value">{formatUsd(product.price)}</span>
            <span className="card__price-currency">USD</span>
          </p>
          <span className="card__cta" aria-hidden="true">
            Ver detalle
          </span>
        </div>
      </article>
    </li>
  );
}
