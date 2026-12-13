import {
  CheckCircle2,
  Clock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import {
  ApiError,
  fetchDashboard,
  type DashboardResponse,
  type UserProfile,
} from '../lib/api';
import {
  formatDateOnly,
  formatFullDateTime,
  formatTimeOnly,
} from '../lib/format';

interface DashboardViewProps {
  user: UserProfile;
  initialLastLogin: string | null;
  onUnauthorized: () => void;
  onLogout: () => Promise<void>;
  loggingOut: boolean;
}

export function DashboardView({
  user,
  initialLastLogin,
  onUnauthorized,
  onLogout,
  loggingOut,
}: DashboardViewProps) {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const res = await fetchDashboard();
        setData(res);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          onUnauthorized();
          return;
        }
        setError(
          err instanceof ApiError
            ? err.message
            : 'No se pudo actualizar la información del panel.'
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [onUnauthorized]
  );

  useEffect(() => {
    loadDashboard(false);
  }, [loadDashboard]);

  const activeUser = data?.user ?? user;
  const ultimoIngreso = data?.ultimoIngreso ?? initialLastLogin;
  const historial = data?.historial ?? [];
  const totalIngresos = data?.totalIngresos ?? historial.length;

  return (
    <section className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-8"
      >
        {/* Encabezado del panel privado */}
        <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
              <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>Sesión activa</span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-500">Acceso protegido</span>
            </div>

            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl">
              ¡Bienvenido, {activeUser.nombre}!
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => loadDashboard(true)}
              disabled={refreshing || loading}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Actualizar</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              disabled={loggingOut}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#132F54] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <LogOut className="h-4 w-4 text-sky-300" aria-hidden="true" />
              <span>{loggingOut ? 'Cerrando...' : 'Cerrar sesión'}</span>
            </button>
          </div>
        </div>

        {/* Tarjeta de información solicitada */}
        <div className="rounded-xl border border-sky-200 bg-gradient-to-r from-[#0B1F3A] to-[#132F54] p-6 text-white shadow-sm sm:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-white sm:text-xl">
                  Has ingresado correctamente a Mi Portal.
                </h2>
                <p className="mt-1 text-sm text-sky-100/90">
                  Tu identidad fue verificada en el servidor mediante una cookie
                  segura HttpOnly y este ingreso quedó registrado en PostgreSQL
                  Neon.
                </p>
              </div>
            </div>

            <div className="shrink-0 text-left sm:text-right">
              <p className="text-xs text-sky-200">Total de ingresos registrados</p>
              <p className="mt-0.5 font-mono text-2xl font-semibold tabular-nums text-white">
                {loading ? '—' : totalIngresos}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        {/* Información del usuario autenticado */}
        <div
          id="cuenta-usuario"
          className="grid grid-cols-1 gap-5 md:grid-cols-3"
        >
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500">
              <User className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              <span>Usuario autenticado</span>
            </div>
            <p className="mt-2.5 font-display text-base font-semibold text-[#0B1F3A]">
              {activeUser.nombre}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Cuenta registrada el {formatDateOnly(activeUser.creadoEn)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500">
              <Mail className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              <span>Correo electrónico</span>
            </div>
            <p className="mt-2.5 break-all font-display text-base font-semibold text-[#0B1F3A]">
              {activeUser.correo}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Identificador #{activeUser.id}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500">
              <Clock className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              <span>Fecha y hora del último ingreso</span>
            </div>
            <p className="mt-2.5 font-display text-base font-semibold tabular-nums text-[#0B1F3A]">
              {formatFullDateTime(ultimoIngreso)}
            </p>
            <p className="mt-1 text-xs text-emerald-700">
              Sesión activa verificada
            </p>
          </div>
        </div>

        {/* Historial de inicios de sesión en Neon */}
        <div
          id="historial-ingresos"
          className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
        >
          <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-base font-semibold text-[#0B1F3A]">
                Historial reciente de inicios de sesión
              </h2>
              <p className="text-xs text-slate-500">
                Registros almacenados automáticamente en la tabla inicios_sesion
                de Neon PostgreSQL
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              Mostrando {historial.length} de {totalIngresos} registros
            </span>
          </div>

          {loading ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-10 w-full animate-pulse rounded-lg bg-slate-100"
                />
              ))}
            </div>
          ) : historial.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-slate-700">
                Aún no hay registros de inicio de sesión disponibles.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Cada vez que ingreses con tu cuenta se guardará aquí la fecha y
                hora exacta.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
                    <th className="px-6 py-3">Registro</th>
                    <th className="px-6 py-3">Fecha</th>
                    <th className="px-6 py-3">Hora</th>
                    <th className="px-6 py-3 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {historial.map((registro, index) => (
                    <tr
                      key={registro.id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-6 py-3 font-mono text-xs tabular-nums text-slate-600">
                        #{registro.id}
                        {index === 0 ? ' · Actual' : ''}
                      </td>
                      <td className="px-6 py-3 text-slate-800">
                        {formatDateOnly(registro.fechaHora)}
                      </td>
                      <td className="px-6 py-3 font-mono text-xs tabular-nums text-slate-700">
                        {formatTimeOnly(registro.fechaHora)}
                      </td>
                      <td className="px-6 py-3 text-right text-xs font-medium text-emerald-700">
                        Acceso verificado
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.div>
    </section>
  );
}
