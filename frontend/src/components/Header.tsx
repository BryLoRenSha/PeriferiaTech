import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CATEGORY_LABELS,
  PRODUCT_CATEGORIES,
  type CategoryFilter,
} from '../api/types';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  search?: string;
  onSearchChange?: (value: string) => void;
  category?: CategoryFilter;
  onCategoryChange?: (value: CategoryFilter) => void;
}

export function Header({
  search,
  onSearchChange,
  category,
  onCategoryChange,
}: HeaderProps) {
  const navigate = useNavigate();
  const isControlled = typeof onSearchChange === 'function';
  const [localSearch, setLocalSearch] = useState('');
  const value = isControlled ? (search ?? '') : localSearch;
  const selectedCategory = category ?? 'TODOS';

  function handleSearchChange(next: string) {
    if (isControlled) {
      onSearchChange?.(next);
      return;
    }
    setLocalSearch(next);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isControlled) {
      return;
    }
    const query = localSearch.trim();
    navigate(query ? `/?q=${encodeURIComponent(query)}` : '/');
  }

  function handleCategoryChange(next: CategoryFilter) {
    if (onCategoryChange) {
      onCategoryChange(next);
      return;
    }
    navigate(next === 'TODOS' ? '/' : `/?categoria=${next}`);
  }

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="brand" to="/" aria-label="PeriferiaTech, ir al catálogo">
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__name">
            Periferia<span className="brand__accent">Tech</span>
          </span>
        </Link>

        <div className="select">
          <label className="visually-hidden" htmlFor="category-filter">
            Filtrar por categoría
          </label>
          <select
            id="category-filter"
            className="select__control"
            value={selectedCategory}
            onChange={(event) =>
              handleCategoryChange(event.target.value as CategoryFilter)
            }
          >
            <option value="TODOS">Categorías: Todos</option>
            {PRODUCT_CATEGORIES.map((option) => (
              <option key={option} value={option}>
                {CATEGORY_LABELS[option]}
              </option>
            ))}
          </select>
          <svg
            className="select__chevron"
            viewBox="0 0 16 16"
            width="16"
            height="16"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="M4 6.5 8 10.5 12 6.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="site-header__tools">
          <form className="search" role="search" onSubmit={handleSubmit}>
            <label className="visually-hidden" htmlFor="catalog-search">
              Buscar periféricos
            </label>
            <input
              id="catalog-search"
              className="search__input"
              type="search"
              name="search"
              placeholder="Buscar periféricos..."
              autoComplete="off"
              value={value}
              onChange={(event) => handleSearchChange(event.target.value)}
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
          </form>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
