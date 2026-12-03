import { useEffect, useState, type ReactNode } from 'react';
import { getUser } from '@netlify/identity';
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Layers } from 'lucide-react';
import { useFavs } from './components/ui';
import { AppPage, Catalog, Guide, Home, NotFound } from './pages';
import { Admin } from './Admin';
import { SetPage } from './Sets';
import { Login } from './Login';
import { ResetPassword } from './ResetPassword';

function ProtectedSite({ children }: { children: ReactNode }) {
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    getUser()
      .then(user => {
        if (active) setAuthorized(user?.roles?.includes('admin') === true);
      })
      .catch(() => {
        if (active) setAuthorized(false);
      });
    return () => { active = false; };
  }, []);

  if (authorized === null) return <p>Проверка доступа…</p>;
  if (!authorized) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  const f = useFavs();
  const location = useLocation();
  const isSetMode = location.pathname === '/sets';
  const isAuthPage = location.pathname === '/login' || location.pathname === '/reset-password';
  const showAdminChrome = !isSetMode && !isAuthPage;

  return (
    <>
      <header className="top">
        <div className="wrap bar">
          {showAdminChrome ? (
            <NavLink to="/" className="logo"><Layers size={20} /> AppDock</NavLink>
          ) : (
            <span className="logo"><Layers size={20} /> AppDock</span>
          )}
          {showAdminChrome && (
            <nav>
              <NavLink to="/" end>Главная</NavLink>
              <NavLink to="/catalog">Каталог</NavLink>
              <NavLink to="/guide">Инструкция</NavLink>
              <NavLink to="/guide#faq">FAQ</NavLink>
              <NavLink to="/admin">Добавить</NavLink>
            </nav>
          )}
        </div>
      </header>

      <main className="wrap">
        <Routes>
          <Route path="/" element={<ProtectedSite><Home f={f} /></ProtectedSite>} />
          <Route path="/catalog" element={<ProtectedSite><Catalog f={f} /></ProtectedSite>} />
          <Route path="/app/:id" element={<ProtectedSite><AppPage f={f} /></ProtectedSite>} />
          <Route path="/guide" element={<ProtectedSite><Guide /></ProtectedSite>} />
          <Route path="/login" element={<Login />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/admin" element={<ProtectedSite><Admin /></ProtectedSite>} />
          <Route path="/sets" element={<SetPage />} />
          <Route path="*" element={<ProtectedSite><NotFound /></ProtectedSite>} />
        </Routes>
      </main>

      {showAdminChrome && (
        <footer className="wrap foot">
          AppDock не запрашивает данные Apple ID.
        </footer>
      )}
    </>
  );
}
