import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  UserPlus,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type FormEvent } from 'react';
import { ApiError, registerUser } from '../lib/api';
import { isValidEmail } from '../lib/format';
import type { AppView } from './Navbar';

interface RegisterViewProps {
  databaseConfigured: boolean | null;
  onRegistered: (email: string) => void;
  onNavigate: (view: AppView) => void;
}

export function RegisterView({
  databaseConfigured,
  onRegistered,
  onNavigate,
}: RegisterViewProps) {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const trimmedName = nombre.trim();
    const trimmedEmail = correo.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail || !password || !confirmPassword) {
      setError('Todos los campos son obligatorios.');
      return;
    }

    if (trimmedName.length < 2) {
      setError('Ingresa tu nombre completo (mínimo 2 caracteres).');
      return;
    }

    if (!isValidEmail(trimmedEmail)) {
      setError('Ingresa un correo electrónico con formato válido.');
      return;
    }

    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden. Verifica ambos campos.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await registerUser({
        nombre: trimmedName,
        correo: trimmedEmail,
        password,
        confirmPassword,
      });
      setRegisteredEmail(trimmedEmail);
      setSuccessMessage(response.message);
      setNombre('');
      setCorreo('');
      setPassword('');
      setConfirmPassword('');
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
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-[#0284C7]">
              <UserPlus className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1F3A]">
                Crear una cuenta
              </h1>
              <p className="text-sm text-slate-500">
                Regístrate para acceder a Mi Portal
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
                Configura{' '}
                <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px] text-[#0B1F3A]">
                  DATABASE_URL
                </code>{' '}
                en el servidor para almacenar las cuentas en PostgreSQL Neon.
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

          {successMessage && (
            <div
              role="status"
              className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-medium">{successMessage}</p>
                  <button
                    type="button"
                    onClick={() => onRegistered(registeredEmail)}
                    className="mt-3 inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132F54]"
                  >
                    Ir a iniciar sesión
                  </button>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="reg-nombre"
                className="block text-sm font-medium text-[#0B1F3A]"
              >
                Nombre completo
              </label>
              <input
                id="reg-nombre"
                name="nombre"
                type="text"
                autoComplete="name"
                required
                maxLength={100}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. María Fernanda López"
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:border-[#0284C7] focus:outline-2 focus:outline-sky-200"
              />
            </div>

            <div>
              <label
                htmlFor="reg-correo"
                className="block text-sm font-medium text-[#0B1F3A]"
              >
                Correo electrónico
              </label>
              <input
                id="reg-correo"
                name="correo"
                type="email"
                autoComplete="email"
                required
                maxLength={150}
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="nombre@institucion.com"
                className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:border-[#0284C7] focus:outline-2 focus:outline-sky-200"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-sm font-medium text-[#0B1F3A]"
              >
                Contraseña
              </label>
              <div className="relative mt-1.5">
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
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

            <div>
              <label
                htmlFor="reg-confirm-password"
                className="block text-sm font-medium text-[#0B1F3A]"
              >
                Confirmar contraseña
              </label>
              <div className="relative mt-1.5">
                <input
                  id="reg-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repite tu contraseña"
                  className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-3.5 pr-11 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:border-[#0284C7] focus:outline-2 focus:outline-sky-200"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-r-lg text-slate-500 hover:text-[#0B1F3A] focus-visible:outline-2 focus-visible:outline-[#0284C7]"
                  aria-label={
                    showConfirmPassword
                      ? 'Ocultar confirmación de contraseña'
                      : 'Mostrar confirmación de contraseña'
                  }
                >
                  {showConfirmPassword ? (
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
              className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors duration-150 hover:bg-[#132F54] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
            >
              <UserPlus className="h-4 w-4 text-sky-300" aria-hidden="true" />
              <span>{submitting ? 'Registrando cuenta...' : 'Crear cuenta'}</span>
            </button>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-5 text-center text-sm text-slate-600">
            ¿Ya tienes una cuenta?{' '}
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="cursor-pointer font-semibold text-[#0284C7] hover:text-[#0369A1] hover:underline"
            >
              Iniciar sesión
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
