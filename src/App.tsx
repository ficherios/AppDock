import { NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Layers } from 'lucide-react';
import { useFavs } from './components/ui';
import { AppPage, Catalog, Guide, Home, NotFound } from './pages';
import { Admin } from './Admin';
import { SetPage } from './Sets';

export default function App() {
  const f = useFavs();
  const location = useLocation();

  const isSetMode =
    location.pathname === '/sets' ||
    new URLSearchParams(location.search).get('fromSet') === '1';

  return (
    <>
      <header className="top">
        <div className="wrap bar">
          {isSetMode ? (
            <span className="logo"><Layers size={20} /> AppDock</span>
          ) : (
            <NavLink to="/" className="logo"><Layers size={20} /> AppDock</NavLink>
          )}

          <nav>
            {isSetMode ? (
              <NavLink to="/guide?fromSet=1">Инструкция</NavLink>
            ) : (
              <>
                <NavLink to="/" end>Главная</NavLink>
                <NavLink to="/catalog">Каталог</NavLink>
                <NavLink to="/guide">Инструкция</NavLink>
                <NavLink to="/guide#faq">FAQ</NavLink>
                <NavLink to="/admin">Добавить</NavLink>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="wrap">
        <Routes>
          <Route path="/" element={<Home f={f} />} />
          <Route path="/catalog" element={<Catalog f={f} />} />
          <Route path="/app/:id" element={<AppPage f={f} />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/sets" element={<SetPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {!isSetMode && (
        <footer className="wrap foot">
          AppDock не запрашивает данные Apple ID.
        </footer>
      )}
    </>
  );
}
