import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import type { AppItem, Video } from '../types';
import { media } from '../data';

export function useFavs() {
  const [favs, set] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('favs') || '[]'); } catch { return []; } });
  const toggle = (id: string) => set(p => {
    const n = p.includes(id) ? p.filter(x => x !== id) : [...p, id];
    try { localStorage.setItem('favs', JSON.stringify(n)); } catch { /* приватный режим */ }
    return n;
  });
  return { favs, toggle };
}
export type Favs = ReturnType<typeof useFavs>;

export function AppIcon({ a, size = 64 }: { a: AppItem; size?: number }) {
  const [bad, setBad] = useState(false);
  const i = a.icon;
  return (
    <div className="icon" style={{ width: size, height: size, fontSize: size * 0.5, background: `linear-gradient(135deg,${i.from},${i.to})` }}>
      {i.src && !bad ? <img src={media(i.src)} alt="" loading="lazy" onError={() => setBad(true)} /> : i.glyph}
    </div>
  );
}

export function AppCard({ a, f }: { a: AppItem; f: Favs }) {
  const on = f.favs.includes(a.id);
  return (
    <article className="card">
      <button className={'fav' + (on ? ' on' : '')} aria-label="В избранное" onClick={() => f.toggle(a.id)}><Heart size={18} fill={on ? 'currentColor' : 'none'} /></button>
      <AppIcon a={a} />
      <h3>{a.name}</h3>
      <span className="tag">{a.category}</span>
      <p>{a.description}</p>
      <Link className="btn ghost" to={`/app/${a.id}`}>Подробнее</Link>
    </article>
  );
}

export function Videos({ list }: { list: Video[] }) {
  const [i, setI] = useState(0);
  const [st, setSt] = useState<'load' | 'ok' | 'err'>('load');
  useEffect(() => setSt('load'), [i]);
  const v = list[i];
  return (
    <div>
      {list.length > 1 && <div className="chips">{list.map((x, k) => <button key={k} className={'chip' + (k === i ? ' on' : '')} onClick={() => setI(k)}>{x.title}</button>)}</div>}
      <div className="video">
        {st === 'err'
          ? <p className="msg">Видео не загрузилось. Проверьте адрес файла или соединение и обновите страницу.</p>
          : <video key={v.src} src={media(v.src)} poster={media(v.poster)} controls playsInline preload="metadata" onLoadedMetadata={() => setSt('ok')} onError={() => setSt('err')} />}
        {st === 'load' && <div className="spin" />}
      </div>
    </div>
  );
}
