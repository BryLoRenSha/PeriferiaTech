import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { useDocumentTitle } from '../lib/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Página no encontrada');

  return (
    <>
      <Header />
      <main className="detail">
        <div className="state">
          <h1 className="state__title">Página no encontrada</h1>
          <p className="state__body">El enlace que abriste no existe.</p>
          <Link className="button" to="/">
            Ver el catálogo
          </Link>
        </div>
      </main>
    </>
  );
}
