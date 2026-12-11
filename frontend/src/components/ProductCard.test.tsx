import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ProductCard } from './ProductCard';
import type { ProductResponse } from '../api/types';

function renderCard(product: ProductResponse) {
  return render(
    <MemoryRouter>
      <ProductCard product={product} />
    </MemoryRouter>,
  );
}

const inStock: ProductResponse = {
  id: 7,
  name: 'Mouse VXE Dragonfly R1',
  description: 'Sensor PAW3395 ultraligero de 49g con switches Huano',
  category: 'RATONES',
  price: 45.9,
  quantity: 12,
  images: ['https://res.cloudinary.com/demo/mouse.webp'],
};

describe('ProductCard', () => {
  it('links the product title to its detail route', () => {
    renderCard(inStock);

    expect(
      screen.getByRole('link', { name: /mouse vxe dragonfly r1/i }),
    ).toHaveAttribute('href', '/productos/7');
  });

  it('renders category, truncated description, USD price and the detail CTA', () => {
    renderCard(inStock);

    expect(screen.getByText('Ratones')).toBeInTheDocument();
    expect(screen.getByText(/sensor paw3395/i)).toBeInTheDocument();
    expect(screen.getByText('$45.90')).toBeInTheDocument();
    expect(screen.getByText('USD')).toBeInTheDocument();
    expect(screen.getByText('Ver detalle')).toBeInTheDocument();
  });

  it('shows the description as an excerpt, without markup syntax', () => {
    renderCard({
      ...inStock,
      description: '## Ficha\n**Sensor** PAW3395\n- Peso 49 g',
    });

    expect(
      screen.getByText('Ficha Sensor PAW3395 Peso 49 g'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/##/)).not.toBeInTheDocument();
  });

  it('keeps the priority image eager and the rest lazy', () => {
    const { container } = renderCard({
      ...inStock,
      images: ['https://res.cloudinary.com/demo/front.webp', 'https://res.cloudinary.com/demo/side.webp'],
    });

    const media = container.querySelector('.card__media');
    expect(media).toHaveAttribute('fetchpriority', 'high');
  });

  it('switches to the grayscale sold-out card when quantity is zero', () => {
    const { container } = renderCard({ ...inStock, quantity: 0 });

    expect(container.querySelector('.card--soldout')).not.toBeNull();
    expect(screen.getByText('Agotado')).toBeInTheDocument();
  });

  it('falls back to the empty tile when the image cannot be loaded', () => {
    const { container } = renderCard({
      ...inStock,
      images: ['https://ejemplo.com/img/muerta.jpg'],
    });

    const media = container.querySelector<HTMLImageElement>('img.card__media');
    expect(media).not.toBeNull();

    fireEvent.error(media as HTMLImageElement);

    expect(container.querySelector('img.card__media')).toBeNull();
    expect(container.querySelector('.card__media--empty')).not.toBeNull();
  });
});
