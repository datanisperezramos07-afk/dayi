import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, LogIn } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type FormEvent } from 'react';
import { ApiError, loginUser, type UserProfile } from '../lib/api';
import { isValidEmail } from '../lib/format';
import type { AppView } from './Navbar';

interface LoginViewProps {
  databaseConfigured: boolean | null;
  prefilledEmail?: string;
  onLoginSuccess: (user: UserProfile, ultimoIngreso: string) => void;
  onNavigate: (view: AppView) => void;
}

export function LoginView({
  databaseConfigured,
  prefilledEmail = '',
  onLoginSuccess,
  onNavigate,
}: LoginViewProps) {
  const [correo, setCorreo] = useState(prefilledEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = correo.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setError('Por favor, completa tu correo electrónico y contraseña.');
      return;
    }

    if (!isValidEmail(trimmedEmail)) {
      setError('Ingresa un correo electrónico con formato válido.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await loginUser({
        correo: trimmedEmail,
        password,
      });
      onLoginSuccess(response.user, response.ultimoIngreso);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('No se pudo conectar con el servidor. Inténtalo nuevamente.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md"
      >
        <button
          type="button"
          onClick={() => onNavigate('welcome')}
          className="mb-5 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-[#0B1F3A]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Volver al inicio</span>
        </button>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1F3A] text-white">
              <Lock className="h-5 w-5 text-sky-300" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1F3A]">
                Iniciar sesión
              </h1>
              <p className="text-sm text-slate-500">
                Accede a tu panel privado de Mi Portal
              </p>
            </div>
          </div>

          {databaseConfigured === false && (
            <div
              role="status"
              className="mt-5 rounded-lg border border-sky-200 bg-sky-50 p-3.5 text-xs leading-relaxed text-[#0B1F3A]"
            >
              <p className="font-semibold">
                Base de datos Neon pendiente de configuración
              </p>
              <p className="mt-1 text-slate-700">
                Para guardar y autenticar usuarios reales, agrega tu cadena de
                conexión en la variable de entorno{' '}
                <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px] text-[#0B1F3A]">
                  DATABASE_URL
                </code>
                .
              </p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="login-correo"
                className="block text-sm font-medium text-[#0B1F3A]"
              >
                Correo electrónico
              </label>
              <input
                id="login-correo"
                name="correo"
                type="email"
                autoComplete="email"
                required
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="nombre@institucion.com"
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:border-[#0284C7] focus:outline-2 focus:outline-sky-200"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-[#0B1F3A]"
              >
                Contraseña
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                  className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-3.5 pr-11 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:border-[#0284C7] focus:outline-2 focus:outline-sky-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-r-lg text-slate-500 hover:text-[#0B1F3A] focus-visible:outline-2 focus-visible:outline-[#0284C7]"
                  aria-label={
                    showPassword
                      ? 'Ocultar contraseña'
                      : 'Mostrar contraseña'
                  }
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors duration-150 hover:bg-[#132F54] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
            >
              <LogIn className="h-4 w-4 text-sky-300" aria-hidden="true" />
              <span>{submitting ? 'Verificando acceso...' : 'Iniciar sesión'}</span>
            </button>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-5 text-center text-sm text-slate-600">
            ¿Aún no tienes cuenta?{' '}
            <button
              type="button"
              onClick={() => onNavigate('register')}
              className="cursor-pointer font-semibold text-[#0284C7] hover:text-[#0369A1] hover:underline"
            >
              Crear una cuenta
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
