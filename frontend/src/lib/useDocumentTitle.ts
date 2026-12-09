import { useEffect } from 'react';

/** The title declared in index.html, used when a page has nothing more specific. */
export const SITE_TITLE = 'PeriferiaTech — Catálogo de Periféricos';

/**
 * Keeps document.title in sync with the rendered page. Routes render as
 * "<page> — PeriferiaTech"; pass no title for the catalog itself. It always
 * writes, so navigating away never leaves the previous page's title behind.
 */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — PeriferiaTech` : SITE_TITLE;
  }, [title]);
}
