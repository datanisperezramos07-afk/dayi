import { useCallback, useEffect, useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { LoginView } from './components/LoginView';
import { Navbar, type AppView } from './components/Navbar';
import { RegisterView } from './components/RegisterView';
import { WelcomeView } from './components/WelcomeView';
import {
  fetchCurrentUser,
  fetchHealth,
  logoutUser,
  type UserProfile,
} from './lib/api';

function getInitialRoute(): AppView {
  const path = window.location.pathname;
  if (path === '/iniciar-sesion' || path === '/login') return 'login';
  if (path === '/registro' || path === '/register') return 'register';
  if (path === '/panel' || path === '/dashboard') return 'dashboard';
  return 'welcome';
}

function syncBrowserUrl(view: AppView) {
  const pathMap: Record<AppView, string> = {
    welcome: '/',
    login: '/iniciar-sesion',
    register: '/registro',
    dashboard: '/panel',
  };
  const targetPath = pathMap[view];
  if (window.location.pathname !== targetPath) {
    window.history.pushState({ view }, '', targetPath);
  }
}

export default function App() {
  const [view, setView] = useState<AppView>(getInitialRoute);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [lastLogin, setLastLogin] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [databaseConfigured, setDatabaseConfigured] = useState<boolean | null>(
    null
  );
  const [prefilledEmail, setPrefilledEmail] = useState('');

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const [healthRes, meRes] = await Promise.allSettled([
          fetchHealth(),
          fetchCurrentUser(),
        ]);

        if (!active) return;

        if (healthRes.status === 'fulfilled') {
          setDatabaseConfigured(healthRes.value.databaseConfigured);
        }

        if (meRes.status === 'fulfilled' && meRes.value.authenticated) {
          setUser(meRes.value.user);
          setView('dashboard');
          syncBrowserUrl('dashboard');
        } else {
          setUser(null);
          setView((current) => {
            if (current === 'dashboard') {
              syncBrowserUrl('login');
              return 'login';
            }
            return current;
          });
        }
      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    }

    bootstrap();

    const handlePopState = () => {
      const next = getInitialRoute();
      setView(next);
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      active = false;
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const navigate = useCallback(
    (nextView: AppView) => {
      // Protege el panel privado: nadie puede entrar sin sesión iniciada
      if (nextView === 'dashboard' && !user) {
        setView('login');
        syncBrowserUrl('login');
        return;
      }

      if ((nextView === 'login' || nextView === 'register') && user) {
        setView('dashboard');
        syncBrowserUrl('dashboard');
        return;
      }

      setView(nextView);
      syncBrowserUrl(nextView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [user]
  );

  const handleLoginSuccess = useCallback(
    (loggedUser: UserProfile, ultimoIngreso: string) => {
      setUser(loggedUser);
      setLastLogin(ultimoIngreso);
      setView('dashboard');
      syncBrowserUrl('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleRegistered = useCallback((email: string) => {
    setPrefilledEmail(email);
    setView('login');
    syncBrowserUrl('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLogout = useCallback(async () => {
    setLoggingOut(true);
    try {
      await logoutUser();
    } catch {
      // Limpia el estado local incluso si la cookie ya había expirado
    } finally {
      setUser(null);
      setLastLogin(null);
      setLoggingOut(false);
      setView('welcome');
      syncBrowserUrl('welcome');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleUnauthorized = useCallback(() => {
    setUser(null);
    setLastLogin(null);
    setView('login');
    syncBrowserUrl('login');
  }, []);

  const effectiveView: AppView =
    view === 'dashboard' && !user ? 'login' : view;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar
        currentView={effectiveView}
        user={user}
        onNavigate={navigate}
        onLogout={handleLogout}
        loggingOut={loggingOut}
      />

      <main className="flex flex-1 flex-col">
        {checkingSession && view === 'dashboard' ? (
          <div className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-16">
            <div className="rounded-xl border border-slate-200 bg-white px-6 py-5 text-sm font-medium text-slate-600 shadow-xs">
              Verificando sesión en el servidor...
            </div>
          </div>
        ) : effectiveView === 'welcome' ? (
          <WelcomeView onNavigate={navigate} />
        ) : effectiveView === 'login' ? (
          <LoginView
            databaseConfigured={databaseConfigured}
            prefilledEmail={prefilledEmail}
            onLoginSuccess={handleLoginSuccess}
            onNavigate={navigate}
          />
        ) : effectiveView === 'register' ? (
          <RegisterView
            databaseConfigured={databaseConfigured}
            onRegistered={handleRegistered}
            onNavigate={navigate}
          />
        ) : user ? (
          <DashboardView
            user={user}
            initialLastLogin={lastLogin}
            onUnauthorized={handleUnauthorized}
            onLogout={handleLogout}
            loggingOut={loggingOut}
          />
        ) : (
          <LoginView
            databaseConfigured={databaseConfigured}
            prefilledEmail={prefilledEmail}
            onLoginSuccess={handleLoginSuccess}
            onNavigate={navigate}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-medium text-[#0B1F3A]">
            Mi Portal · Plataforma Institucional
          </p>
          <div className="flex items-center gap-3">
            <span>Acceso autenticado</span>
            <span aria-hidden="true">·</span>
            <span>PostgreSQL Neon</span>
            <span aria-hidden="true">·</span>
            <span>{new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
