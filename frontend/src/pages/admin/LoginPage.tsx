import { useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ApiError } from '../../api/client';
import { NotAdminError, useAuth } from '../../auth/AuthContext';
import { useDocumentTitle } from '../../lib/useDocumentTitle';

const CREDENTIALS_ERROR = 'Usuario o contraseña incorrectos.';
const NETWORK_ERROR =
  'No se pudo conectar con el servidor. Revisa que el backend esté en marcha.';

function describeLoginFailure(cause: unknown): string {
  if (cause instanceof NotAdminError) return cause.message;
  if (cause instanceof ApiError) {
    // Wrong credentials are 401 per API.md §2; 403 is kept because a deployment
    // whose SecurityConfig does not permit the Spring error dispatch reports it
    // as 403. Both mean the same thing to the user.
    if (cause.status === 401 || cause.status === 403) return CREDENTIALS_ERROR;
    return `No se pudo iniciar sesión (error ${cause.status}).`;
  }
  return NETWORK_ERROR;
}

interface LoginFieldErrors {
  username?: string;
  password?: string;
}

export function LoginPage() {
  useDocumentTitle('Iniciar sesión');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [credentialsRejected, setCredentialsRejected] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setCredentialsRejected(false);

    const nextErrors: LoginFieldErrors = {};
    if (!username.trim()) nextErrors.username = 'Ingresa tu usuario.';
    if (!password) nextErrors.password = 'Ingresa tu contraseña.';
    setFieldErrors(nextErrors);

    if (nextErrors.username || nextErrors.password) {
      (nextErrors.username ? usernameRef : passwordRef).current?.focus();
      return;
    }

    setSubmitting(true);

    try {
      await login(username.trim(), password);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(
        from && from.startsWith('/admin') ? from : '/admin/productos',
        { replace: true },
      );
    } catch (cause) {
      setError(describeLoginFailure(cause));
      setCredentialsRejected(
        cause instanceof ApiError && (cause.status === 401 || cause.status === 403),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-card">
        <Link className="brand login-card__brand" to="/" aria-label="PeriferiaTech, ir al catálogo">
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__name">
            Periferia<span className="brand__accent">Tech</span>
          </span>
        </Link>

        <h1 id="login-title" className="login-card__title">
          Acceso administrador
        </h1>
        <p className="login-card__subtitle">
          Inicia sesión para gestionar el catálogo de PeriferiaTech.
        </p>

        {error && (
          <p id="login-error" className="alert" role="alert">
            {error}
          </p>
        )}

        <form
          className="login-form"
          onSubmit={handleSubmit}
          aria-labelledby="login-title"
          noValidate
        >
          <div className="field">
            <label htmlFor="login-username">Usuario</label>
            <input
              id="login-username"
              ref={usernameRef}
              className="field__input"
              name="username"
              type="text"
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
              required
              aria-invalid={
                fieldErrors.username || credentialsRejected ? true : undefined
              }
              aria-describedby={
                fieldErrors.username
                  ? 'login-username-error'
                  : credentialsRejected
                    ? 'login-error'
                    : undefined
              }
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                setFieldErrors((current) => ({
                  ...current,
                  username: undefined,
                }));
                setCredentialsRejected(false);
              }}
            />
            {fieldErrors.username && (
              <p id="login-username-error" className="field__error">
                {fieldErrors.username}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="login-password">Contraseña</label>
            <div className="field__control">
              <input
                id="login-password"
                ref={passwordRef}
                className="field__input"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                aria-invalid={
                  fieldErrors.password || credentialsRejected ? true : undefined
                }
                aria-describedby={
                  fieldErrors.password
                    ? 'login-password-error'
                    : credentialsRejected
                      ? 'login-error'
                      : undefined
                }
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setFieldErrors((current) => ({
                    ...current,
                    password: undefined,
                  }));
                  setCredentialsRejected(false);
                }}
              />
              <button
                type="button"
                className="field__toggle"
                aria-pressed={showPassword}
                aria-label={
                  showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                }
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
            {fieldErrors.password && (
              <p id="login-password-error" className="field__error">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <button
            className="button login-form__submit"
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'Ingresando...' : 'Iniciar sesión'}
          </button>
        </form>

        <Link className="login-card__back" to="/">
          <span aria-hidden="true">←</span> Volver al catálogo
        </Link>
      </div>
    </main>
  );
}
