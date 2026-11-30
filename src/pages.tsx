import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ExternalLink, Search, Smartphone, TriangleAlert } from 'lucide-react';
import { APPS, media } from './data';
import { CATEGORIES } from './types';
import { AppCard, AppIcon, Videos, type Favs } from './components/ui';

export function Home({ f }: { f: Favs }) {
  return (
    <>
      <section className="hero">
        <div>
          <span className="tag">Каталог для iPhone</span>
          <h1>Приложения для iPhone с понятной установкой</h1>
          <p className="lead">Подборка приложений, пошаговые инструкции и видеоуроки. Ничего лишнего: без паролей и без регистрации.</p>
          <Link className="btn" to="/catalog">Смотреть приложения</Link>
        </div>
        <div className="cloud" aria-hidden>{APPS.slice(0, 6).map((a, k) => <div key={a.id} style={{ animationDelay: k * 0.4 + 's' }}><AppIcon a={a} size={84} /></div>)}</div>
      </section>
      <section><h2>Новинки</h2><div className="grid">{APPS.slice(0, 6).map(a => <AppCard key={a.id} a={a} f={f} />)}</div></section>
    </>
  );
}

export function Catalog({ f }: { f: Favs }) {
  const [q, setQ] = useState(''), [cat, setCat] = useState('Все'), [onlyFav, setOnlyFav] = useState(false);
  const list = useMemo(() => APPS.filter(a =>
    (cat === 'Все' || a.category === cat) && (!onlyFav || f.favs.includes(a.id)) &&
    (a.name + ' ' + a.description).toLowerCase().includes(q.trim().toLowerCase())), [q, cat, onlyFav, f.favs]);
  return (
    <section>
      <h2>Каталог <small>{list.length} из {APPS.length}</small></h2>
      <label className="search"><Search size={18} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Поиск по названию" /></label>
      <div className="chips">
        {['Все', ...CATEGORIES].map(c => <button key={c} className={'chip' + (cat === c ? ' on' : '')} onClick={() => setCat(c)}>{c}</button>)}
        <button className={'chip' + (onlyFav ? ' on' : '')} onClick={() => setOnlyFav(!onlyFav)}>♥ Избранное</button>
      </div>
      {list.length ? <div className="grid">{list.map(a => <AppCard key={a.id} a={a} f={f} />)}</div> : <p className="msg">Ничего не найдено. Измените запрос или категорию.</p>}
    </section>
  );
}

export function AppPage({ f }: { f: Favs }) {
  const a = APPS.find(x => x.id === useParams().id);
  if (!a) return <NotFound />;
  const ins = a.install, ota = ins.type === 'ota', ok = ins.type !== 'none' && !!(ota ? ins.manifest : ins.url);
  const href = ota ? `itms-services://?action=download-manifest&url=${ins.manifest}` : ins.url;
  return (
    <article>
      <Link to="/catalog" className="back">← Каталог</Link>
      <header className="app-head">
        <AppIcon a={a} size={96} />
        <div><h1>{a.name}</h1><span className="tag">{a.category}</span><p className="lead">{a.description}</p></div>
      </header>
      <dl className="meta"><div><dt>Версия</dt><dd>{a.version}</dd></div><div><dt>Размер</dt><dd>{a.size}</dd></div><div><dt>Совместимость</dt><dd><Smartphone size={14} /> iOS {a.ios}+</dd></div></dl>
      {ok
        ? <a className="btn big" href={href} {...(ota ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>{ota ? 'Установить' : ins.type === 'testflight' ? 'Открыть в TestFlight' : ins.type === 'web' ? 'Открыть' : 'Открыть в App Store'} <ExternalLink size={16} /></a>
        : <p className="msg warn"><TriangleAlert size={16} /> Ссылка на установку пока недоступна. Загляните позже.</p>}
      {ota && <p className="msg">Откройте эту страницу в Safari на iPhone. Установка работает только для сборок, подписанных для вашего устройства.</p>}
      {ins.warning && <p className="msg warn"><TriangleAlert size={16} /> {ins.warning}</p>}
      <button className="btn ghost" onClick={() => f.toggle(a.id)}>{f.favs.includes(a.id) ? '♥ В избранном' : '♡ В избранное'}</button>
      {!!a.screenshots?.length && <div className="shots">{a.screenshots.map((s, k) => <img key={k} src={media(s)} alt={`Скриншот ${k + 1}`} loading="lazy" />)}</div>}
      <h2>Инструкция по установке</h2>
      <ol className="steps">{a.steps.map((s, k) => (
        <li key={k} className="step"><span className="num">{k + 1}</span><div><h3>{s.title}</h3><p>{s.text}</p>
          {s.image && <img src={media(s.image)} alt="" loading="lazy" />}{s.tip && <p className="tip">💡 {s.tip}</p>}</div></li>))}</ol>
      {!!a.videos?.length && <><h2>Видеоурок</h2><Videos list={a.videos} /></>}
      {!!a.faq?.length && <><h2>Вопросы</h2>{a.faq.map((x, k) => <details key={k}><summary>{x.q}</summary><p>{x.a}</p></details>)}</>}
    </article>
  );
}

const FAQ = [
  ['Нужно ли вводить Apple ID на сайте?', 'Нет. Сайт никогда не просит логин, пароль или коды Apple. Установка идёт только через App Store, TestFlight или веб-версию.'],
  ['Что значит «ссылка недоступна»?', 'Для приложения ещё не указан способ установки или ссылка устарела. Мы показываем это честно, без обещаний.'],
  ['Какая версия iOS нужна?', 'Минимальная версия указана на странице каждого приложения.'],
];
export function Guide() {
  return (
    <section>
      <h2>Как пользоваться каталогом</h2>
      <ol className="steps">{['Найдите приложение через поиск или категории.', 'Откройте страницу и проверьте совместимость с вашей iOS.', 'Нажмите кнопку установки и следуйте шагам инструкции.'].map((t, k) => <li key={k} className="step"><span className="num">{k + 1}</span><p>{t}</p></li>)}</ol>
      <h2 id="faq">FAQ</h2>
      {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
    </section>
  );
}

export function NotFound() {
  return <section className="nf"><h1>404</h1><p className="lead">Такой страницы нет, возможно, приложение убрали из каталога.</p><Link className="btn" to="/catalog">В каталог</Link></section>;
}
