import { LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { UserProfile } from '../lib/api';
import { BrandLogo } from './BrandLogo';

export type AppView = 'welcome' | 'login' | 'register' | 'dashboard';

interface NavbarProps {
  currentView: AppView;
  user: UserProfile | null;
  onNavigate: (view: AppView) => void;
  onLogout: () => Promise<void>;
  loggingOut: boolean;
}

export function Navbar({
  currentView,
  user,
  onNavigate,
  onLogout,
  loggingOut,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (view: AppView, anchorId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(view);
    if (anchorId) {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(anchorId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zona 1: Logotipo y nombre */}
        <button
          type="button"
          onClick={() => handleNavClick(user ? 'dashboard' : 'welcome')}
          className="cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          aria-label="Ir al inicio de Mi Portal"
        >
          <BrandLogo />
        </button>

        {/* Zona 2: Enlaces de navegación */}
        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex"
        >
          {!user ? (
            <>
              <button
                type="button"
                onClick={() => handleNavClick('welcome')}
                className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1F3A] ${
                  currentView === 'welcome'
                    ? 'text-[#0B1F3A] underline decoration-[#0284C7] decoration-2 underline-offset-8'
                    : ''
                }`}
              >
                Inicio
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('welcome', 'arquitectura')}
                className="cursor-pointer whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1F3A]"
              >
                Seguridad
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('register')}
                className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1F3A] ${
                  currentView === 'register'
                    ? 'text-[#0B1F3A] underline decoration-[#0284C7] decoration-2 underline-offset-8'
                    : ''
                }`}
              >
                Crear cuenta
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('login')}
                className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1F3A] ${
                  currentView === 'login'
                    ? 'text-[#0B1F3A] underline decoration-[#0284C7] decoration-2 underline-offset-8'
                    : ''
                }`}
              >
                Acceso
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNavClick('dashboard')}
                className="cursor-pointer whitespace-nowrap shrink-0 text-[#0B1F3A] underline decoration-[#0284C7] decoration-2 underline-offset-8"
              >
                Panel privado
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('dashboard', 'cuenta-usuario')}
                className="cursor-pointer whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1F3A]"
              >
                Mi cuenta
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('dashboard', 'historial-ingresos')}
                className="cursor-pointer whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1F3A]"
              >
                Historial
              </button>
            </>
          )}
        </nav>

        {/* Zona 3: 1 acción principal */}
        <div className="flex items-center gap-3 shrink-0">
          {!user ? (
            <button
              type="button"
              onClick={() =>
                handleNavClick(currentView === 'login' ? 'register' : 'login')
              }
              className="hidden cursor-pointer items-center justify-center rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#132F54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] whitespace-nowrap shrink-0 sm:inline-flex"
            >
              {currentView === 'login' ? 'Crear cuenta' : 'Iniciar sesión'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onLogout}
              disabled={loggingOut}
              className="hidden cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0B1F3A] transition-colors duration-150 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] whitespace-nowrap shrink-0 sm:inline-flex"
            >
              <LogOut className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span>{loggingOut ? 'Cerrando...' : 'Cerrar sesión'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 md:hidden"
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Menú adaptable para celulares y tabletas */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {!user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNavClick('welcome')}
                  className="w-full cursor-pointer rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Inicio
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('login')}
                  className="w-full cursor-pointer rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Iniciar sesión
                </button>
                <button
                  type="button"
                  onClick={() => handleNavClick('register')}
                  className="w-full cursor-pointer rounded-lg bg-[#0B1F3A] px-3 py-2.5 text-left text-sm font-medium text-white hover:bg-[#132F54]"
                >
                  Crear una cuenta
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNavClick('dashboard')}
                  className="w-full cursor-pointer rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Panel privado
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                  disabled={loggingOut}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-700 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>{loggingOut ? 'Cerrando...' : 'Cerrar sesión'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
