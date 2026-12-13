import { ArrowRight, Building2, Database, Lock, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { AppView } from './Navbar';

interface WelcomeViewProps {
  onNavigate: (view: AppView) => void;
}

const HERO_IMAGE_PATH =
  '/src/assets/images/hero_mi_portal_architecture_1797184820435.jpg';

export function WelcomeView({ onNavigate }: WelcomeViewProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="flex flex-col">
      {/* Sección Hero Principal */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-24 lg:pt-14">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Columna de contenido */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-6"
          >
            <p className="text-sm font-medium text-[#0284C7]">
              Plataforma institucional de acceso privado
            </p>

            <h1 className="mt-3 max-w-xl text-balance font-display text-[clamp(2.25rem,4vw,3.35rem)] font-bold leading-[1.1] tracking-tight text-[#0B1F3A]">
              Bienvenido a Mi Portal
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
              Accede a tu cuenta para ingresar a nuestra plataforma. Gestiona tu
              sesión privada con verificación de identidad y registro automático
              de ingresos en PostgreSQL Neon.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-[#132F54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] whitespace-nowrap shrink-0"
              >
                <Lock className="h-4 w-4 text-sky-300" aria-hidden="true" />
                <span>Iniciar sesión</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-6 py-3 text-sm font-semibold text-[#0B1F3A] transition-colors duration-150 hover:border-sky-300 hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] whitespace-nowrap shrink-0"
              >
                <UserPlus className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>Crear una cuenta</span>
              </button>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-slate-200 pt-6 text-xs text-slate-500">
              <span>Cifrado bcrypt</span>
              <span aria-hidden="true">·</span>
              <span>Cookies HttpOnly</span>
              <span aria-hidden="true">·</span>
              <span>Auditoría en PostgreSQL Neon</span>
            </div>
          </motion.div>

          {/* Columna visual */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative h-72 overflow-hidden rounded-2xl border border-slate-200 bg-[#0B1F3A] shadow-sm sm:h-96 lg:h-full lg:min-h-[420px]">
              {!imageError ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Atrio arquitectónico moderno de Mi Portal en tonos azul oscuro y blanco"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B1F3A] via-[#132F54] to-[#0284C7] p-8 text-center text-white">
                  <Building2 className="mb-3 h-12 w-12 text-sky-300" aria-hidden="true" />
                  <p className="font-display text-lg font-semibold">Mi Portal</p>
                  <p className="mt-1 text-sm text-sky-100">
                    Entorno institucional seguro
                  </p>
                </div>
              )}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/85 via-[#0B1F3A]/20 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <p className="text-xs font-medium text-sky-200">
                  Control de acceso institucional
                </p>
                <p className="mt-1 text-sm font-medium text-white/95">
                  Sesiones verificadas en el servidor y trazabilidad de cada ingreso.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Sección de arquitectura y seguridad */}
      <section
        id="arquitectura"
        className="border-t border-slate-200 bg-white py-16 lg:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl">
              Arquitectura diseñada para proteger cada acceso
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Cada registro e inicio de sesión se valida en el servidor antes de
              autorizar el ingreso al panel privado.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-100 text-[#0284C7]">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-[#0B1F3A]">
                01. Gestión de usuarios
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Registro con validación de formato, verificación de contraseñas
                coincidentes y control de correos duplicados.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-100 text-[#0284C7]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-[#0B1F3A]">
                02. Seguridad en el servidor
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Contraseñas protegidas mediante hash bcrypt, consultas SQL
                parametrizadas y sesiones mediante cookies HttpOnly.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-100 text-[#0284C7]">
                <Database className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-[#0B1F3A]">
                03. Historial en Neon
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Cada inicio de sesión correcto registra automáticamente el
                identificador del usuario y la fecha exacta en PostgreSQL.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
