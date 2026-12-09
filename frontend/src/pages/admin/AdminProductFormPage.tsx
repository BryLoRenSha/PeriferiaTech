import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError, adminProductsApi } from '../../api/client';
import {
  CATEGORY_LABELS,
  PRODUCT_CATEGORIES,
  type AdminProductRequest,
  type ImageUploadResponse,
  type ProductCategory,
} from '../../api/types';
import { useAuth } from '../../auth/AuthContext';
import { useDocumentTitle } from '../../lib/useDocumentTitle';

const MIN_IMAGES = 4;
const MAX_IMAGES = 6;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

type LoadStatus = 'loading' | 'ready' | 'notfound' | 'error';

type FieldName = 'name' | 'description' | 'price' | 'quantity' | 'images';

const FIELD_ORDER: readonly FieldName[] = [
  'name',
  'description',
  'price',
  'quantity',
  'images',
];

function isAuthError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 401 || error.status === 403)
  );
}

export function AdminProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { session, logout } = useAuth();
  const token = session?.token ?? '';

  const productId = id ? Number(id) : null;
  const isEdit =
    productId !== null && Number.isInteger(productId) && productId > 0;

  useDocumentTitle(isEdit ? 'Editar producto' : 'Nuevo producto');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ProductCategory>('TECLADOS');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [active, setActive] = useState(true);
  const [images, setImages] = useState<ImageUploadResponse[]>([]);
  const [loadStatus, setLoadStatus] = useState<LoadStatus>(
    isEdit ? 'loading' : 'ready',
  );
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<FieldName, string>>
  >({});
  const [imageError, setImageError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const nameRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const priceRef = useRef<HTMLInputElement>(null);
  const quantityRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isEdit) {
      setLoadStatus('ready');
      return;
    }

    const controller = new AbortController();
    setLoadStatus('loading');

    adminProductsApi
      .list(token, undefined, controller.signal)
      .then((data) => {
        const found = data.find((product) => product.id === productId);
        if (!found) {
          setLoadStatus('notfound');
          return;
        }
        setName(found.name);
        setDescription(found.description);
        setCategory(found.productCategory);
        setPrice(String(found.price));
        setQuantity(String(found.quantity));
        setActive(found.active);
        setImages(found.images);
        setLoadStatus('ready');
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
        setLoadStatus('error');
      });

    return () => controller.abort();
  }, [isEdit, productId, token, reloadKey, logout, navigate]);

  async function handleFiles(files: File[]) {
    if (files.length === 0) return;

    setImageError(null);

    if (images.length + files.length > MAX_IMAGES) {
      setImageError(`Puedes subir como máximo ${MAX_IMAGES} imágenes.`);
      return;
    }

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        setImageError('Solo se permiten archivos de imagen.');
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setImageError('Cada imagen debe pesar 2 MB o menos.');
        return;
      }
    }

    setUploading(true);
    try {
      for (const file of files) {
        const uploaded = await adminProductsApi.uploadImage(token, file);
        setImages((current) => [...current, uploaded]);
      }
      clearFieldError('images');
    } catch (error) {
      setImageError(
        error instanceof Error
          ? error.message
          : 'No se pudo subir la imagen.',
      );
    } finally {
      setUploading(false);
    }
  }

  function removeImage(index: number) {
    setImages((current) => current.filter((_, position) => position !== index));
  }

  function clearFieldError(field: FieldName) {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function validate(): Partial<Record<FieldName, string>> {
    const next: Partial<Record<FieldName, string>> = {};
    const priceValue = Number(price);
    const quantityValue = Number(quantity);

    if (!name.trim()) {
      next.name = 'El nombre del producto es obligatorio.';
    }
    if (!description.trim()) {
      next.description = 'La descripción del producto es obligatoria.';
    }
    if (!Number.isFinite(priceValue) || priceValue <= 0) {
      next.price = 'El precio debe ser un número mayor que cero.';
    }
    if (!Number.isInteger(quantityValue) || quantityValue < 1) {
      next.quantity = 'La cantidad debe ser un entero mayor o igual a 1.';
    }
    if (images.length < MIN_IMAGES || images.length > MAX_IMAGES) {
      next.images = `El producto debe tener entre ${MIN_IMAGES} y ${MAX_IMAGES} imágenes.`;
    }

    return next;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const nextErrors = validate();
    setFieldErrors(nextErrors);

    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalid) {
      const target = {
        name: nameRef,
        description: descriptionRef,
        price: priceRef,
        quantity: quantityRef,
        images: fileInputRef,
      }[firstInvalid];
      target.current?.focus();
      return;
    }

    const payload: AdminProductRequest = {
      name: name.trim(),
      description: description.trim(),
      category,
      price: Number(price),
      quantity: Number(quantity),
      images,
      active,
    };

    void save(payload);
  }

  async function save(payload: AdminProductRequest) {
    setSubmitting(true);
    try {
      if (isEdit && productId !== null) {
        await adminProductsApi.update(token, productId, payload);
      } else {
        await adminProductsApi.create(token, payload);
      }
      navigate('/admin/productos', {
        replace: true,
        state: { flash: isEdit ? 'Cambios guardados.' : 'Producto creado.' },
      });
    } catch (error) {
      if (isAuthError(error)) {
        logout();
        navigate('/admin/login', { replace: true });
        return;
      }
      if (error instanceof ApiError && error.errors.length > 0) {
        setFormError(`${error.message}: ${error.errors.join(' · ')}`);
      } else {
        setFormError(
          error instanceof Error
            ? error.message
            : 'No se pudo guardar el producto.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loadStatus === 'loading') {
    return (
      <section className="admin-page">
        <p className="admin-page__status" role="status">
          Cargando producto...
        </p>
      </section>
    );
  }

  if (loadStatus === 'notfound') {
    return (
      <section className="admin-page">
        <div className="state">
          <h1 className="state__title">Producto no encontrado</h1>
          <p className="state__body">
            El producto que intentas editar no existe.
          </p>
          <Link className="button" to="/admin/productos">
            Volver a productos
          </Link>
        </div>
      </section>
    );
  }

  if (loadStatus === 'error') {
    return (
      <section className="admin-page">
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
      </section>
    );
  }

  return (
    <section className="admin-page">
      <Link className="back-link" to="/admin/productos">
        <span aria-hidden="true">←</span> Volver a productos
      </Link>

      <div className="admin-page-head">
        <div>
          <h1 id="product-form-title" className="admin-page__title">
            {isEdit ? 'Editar producto' : 'Nuevo producto'}
          </h1>
          <p className="admin-page__subtitle">
            {isEdit
              ? 'Actualiza los datos y las imágenes del producto.'
              : 'Completa los datos y sube entre 4 y 6 imágenes.'}
          </p>
        </div>
      </div>

      {formError && (
        <p className="alert" role="alert">
          {formError}
        </p>
      )}

      <form
        className="admin-form"
        onSubmit={handleSubmit}
        aria-labelledby="product-form-title"
        noValidate
      >
        <div className="admin-form__grid">
          <div className="field field--wide">
            <label htmlFor="product-name">Nombre</label>
            <input
              id="product-name"
              ref={nameRef}
              className="field__input"
              name="name"
              type="text"
              required
              aria-invalid={fieldErrors.name ? true : undefined}
              aria-describedby={
                fieldErrors.name ? 'product-name-error' : undefined
              }
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                clearFieldError('name');
              }}
            />
            {fieldErrors.name && (
              <p id="product-name-error" className="field__error">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div className="field field--wide">
            <label htmlFor="product-description">Descripción</label>
            <textarea
              id="product-description"
              ref={descriptionRef}
              className="field__input"
              name="description"
              rows={4}
              required
              aria-invalid={fieldErrors.description ? true : undefined}
              aria-describedby={
                fieldErrors.description
                  ? 'product-description-error'
                  : undefined
              }
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                clearFieldError('description');
              }}
            />
            {fieldErrors.description && (
              <p id="product-description-error" className="field__error">
                {fieldErrors.description}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="product-category">Categoría</label>
            <select
              id="product-category"
              className="field__input"
              name="category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as ProductCategory)
              }
            >
              {PRODUCT_CATEGORIES.map((option) => (
                <option key={option} value={option}>
                  {CATEGORY_LABELS[option]}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="product-price">Precio (USD)</label>
            <input
              id="product-price"
              ref={priceRef}
              className="field__input"
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              inputMode="decimal"
              required
              aria-invalid={fieldErrors.price ? true : undefined}
              aria-describedby={
                fieldErrors.price ? 'product-price-error' : undefined
              }
              value={price}
              onChange={(event) => {
                setPrice(event.target.value);
                clearFieldError('price');
              }}
            />
            {fieldErrors.price && (
              <p id="product-price-error" className="field__error">
                {fieldErrors.price}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="product-quantity">Cantidad</label>
            <input
              id="product-quantity"
              ref={quantityRef}
              className="field__input"
              name="quantity"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              required
              aria-invalid={fieldErrors.quantity ? true : undefined}
              aria-describedby={
                fieldErrors.quantity ? 'product-quantity-error' : undefined
              }
              value={quantity}
              onChange={(event) => {
                setQuantity(event.target.value);
                clearFieldError('quantity');
              }}
            />
            {fieldErrors.quantity && (
              <p id="product-quantity-error" className="field__error">
                {fieldErrors.quantity}
              </p>
            )}
          </div>

          <div className="field field--checkbox">
            <input
              id="product-active"
              name="active"
              type="checkbox"
              checked={active}
              onChange={(event) => setActive(event.target.checked)}
            />
            <label htmlFor="product-active">
              Activo (visible en el catálogo)
            </label>
          </div>

          <fieldset className="admin-images field--wide">
            <legend>Imágenes (4 a 6)</legend>

            <ul className="admin-images__grid">
              {images.map((image, index) => (
                <li key={`${image.publicId}-${index}`} className="admin-images__item">
                  <img
                    src={image.url}
                    alt={`Imagen ${index + 1} del producto`}
                    width={96}
                    height={96}
                    loading="lazy"
                    decoding="async"
                  />
                  <button
                    type="button"
                    className="admin-images__remove"
                    aria-label={`Quitar imagen ${index + 1}`}
                    onClick={() => removeImage(index)}
                  >
                    ×
                  </button>
                </li>
              ))}
              {images.length === 0 && (
                <li className="admin-images__empty">
                  Todavía no subiste imágenes.
                </li>
              )}
            </ul>

            <p id="product-images-hint" className="admin-images__hint">
              Formatos JPG, PNG o WebP de hasta 2 MB cada uno.
            </p>

            <p id="product-images-count" className="admin-images__count">
              {images.length} de {MAX_IMAGES} imágenes
            </p>

            {fieldErrors.images && (
              <p
                id="product-images-error"
                className="field__error"
                role="alert"
              >
                {fieldErrors.images}
              </p>
            )}

            {imageError && (
              <p
                id="product-images-upload-error"
                className="field__error"
                role="alert"
              >
                {imageError}
              </p>
            )}

            <label
              className="button button--ghost admin-images__upload"
              htmlFor="product-images"
            >
              {uploading ? 'Subiendo imágenes...' : 'Subir imágenes'}
            </label>
            <input
              id="product-images"
              ref={fileInputRef}
              className="visually-hidden"
              type="file"
              accept="image/*"
              multiple
              disabled={uploading}
              aria-invalid={fieldErrors.images ? true : undefined}
              aria-describedby={`product-images-hint product-images-count${
                fieldErrors.images ? ' product-images-error' : ''
              }`}
              onChange={(event) => {
                const files = Array.from(event.target.files ?? []);
                event.target.value = '';
                void handleFiles(files);
              }}
            />
          </fieldset>
        </div>

        <div className="admin-form__actions">
          <Link className="button button--ghost" to="/admin/productos">
            Cancelar
          </Link>
          <button className="button" type="submit" disabled={submitting || uploading}>
            {submitting
              ? 'Guardando...'
              : isEdit
                ? 'Guardar cambios'
                : 'Guardar producto'}
          </button>
        </div>
      </form>
    </section>
  );
}
