import { NavLink, Route, Routes } from 'react-router-dom';
import { Layers } from 'lucide-react';
import { useFavs } from './components/ui';
import { AppPage, Catalog, Guide, Home, NotFound } from './pages';
import { Admin } from './Admin';

export default function App() {
  const f = useFavs();
  return (
    <>
      <header className="top"><div className="wrap bar">
        <NavLink to="/" className="logo"><Layers size={20} /> AppDock</NavLink>
        <nav><NavLink to="/" end>Главная</NavLink><NavLink to="/catalog">Каталог</NavLink><NavLink to="/guide">Инструкция</NavLink><NavLink to="/guide#faq">FAQ</NavLink><NavLink to="/admin">Добавить</NavLink></nav>
      </div></header>
      <main className="wrap">
        <Routes>
          <Route path="/" element={<Home f={f} />} /><Route path="/catalog" element={<Catalog f={f} />} />
          <Route path="/app/:id" element={<AppPage f={f} />} /><Route path="/guide" element={<Guide />} /><Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="wrap foot">AppDock не запрашивает данные Apple ID.</footer>
    </>
  );
}
