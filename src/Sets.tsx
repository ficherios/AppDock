import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Copy, Download, Package } from 'lucide-react';
import { APPS, media } from './data';

export function BundleAdmin() {
  const [name, setName] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  const [shareUrl, setShareUrl] = useState('');

  const toggle = (id: string) => {
    setSelected(current =>
      current.includes(id)
        ? current.filter(x => x !== id)
        : [...current, id]
    );
  };

  const createLink = () => {
    if (!name.trim()) {
      setNotice('Укажи название набора.');
      return;
    }
    if (!selected.length) {
      setNotice('Выбери хотя бы одно приложение.');
      return;
    }

    const params = new URLSearchParams();
    params.set('name', name.trim());
    params.set('apps', selected.join(','));

    const url = `${window.location.origin}${window.location.pathname}#/sets?${params.toString()}`;
    setShareUrl(url);
    setNotice('Ссылка на набор готова. Скопируй её и отправь другу.');
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setNotice('Ссылка скопирована!');
    } catch {
      setNotice('Не удалось скопировать. Выдели ссылку и скопируй вручную.');
    }
  };

  return (
    <div className="admin-panel bundle-admin">
      <h2><Package size={19} /> Создать набор приложений</h2>
      <p className="field-hint">
        Выбери приложения и создай одну ссылку для друга.
      </p>

      <label>
        Название набора
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Например, Для друга"
        />
      </label>

      <div className="bundle-app-list">
        {APPS.map(app => (
          <label className="bundle-choice" key={app.id}>
            <input
              type="checkbox"
              checked={selected.includes(app.id)}
              onChange={() => toggle(app.id)}
            />
            <span>{app.name}</span>
            <small>{app.category}</small>
          </label>
        ))}
      </div>

      <p className="field-hint">Выбрано приложений: {selected.length}</p>

      <button className="btn" type="button" onClick={createLink}>
        <Package size={17} /> Создать ссылку
      </button>

      {shareUrl && (
        <div className="bundle-result">
          <label>
            Ссылка на набор
            <input readOnly value={shareUrl} onFocus={e => e.currentTarget.select()} />
          </label>
          <button className="btn ghost" type="button" onClick={copyLink}>
            <Copy size={17} /> Скопировать ссылку
          </button>
        </div>
      )}

      {notice && <p className="msg" role="status">{notice}</p>}
    </div>
  );
}

export function SetPage() {
  const [params] = useSearchParams();
  const name = params.get('name') || 'Набор приложений';

  const apps = useMemo(() => {
    const ids = (params.get('apps') || '').split(',').filter(Boolean);
    return ids.map(id => APPS.find(app => app.id === id)).filter(Boolean);
  }, [params]);

  if (!apps.length) {
    return (
      <section className="nf">
        <h1>Набор не найден</h1>
        <p className="lead">В ссылке нет приложений или они больше не находятся в каталоге.</p>
      </section>
    );
  }

  return (
    <section className="set-page">
      <span className="tag">AppDock · Подборка приложений</span>
      <h1>{name}</h1>
      <p className="lead">Открой страницу приложения и установи нужные приложения по отдельности.</p>

      <div className="grid">
        {apps.map(app => {
          if (!app) return null;

          const installUrl = app.install.type === 'ota' && app.install.manifest
            ? `itms-services://?action=download-manifest&url=${encodeURIComponent(app.install.manifest)}`
            : app.install.url;

          const iconUrl = media(app.icon.src);

          return (
            <article className="card" key={app.id}>
              <div className="preview-app">
                <div className="preview-icon">
                  {iconUrl ? <img src={iconUrl} alt="" /> : app.icon.glyph}
                </div>
                <div>
                  <h3>{app.name}</h3>
                  <span className="tag">{app.category}</span>
                </div>
              </div>
              <p>{app.description}</p>
              {installUrl && app.install.type !== 'none' ? (
                <a className="btn big" href={installUrl}>
                  <Download size={17} /> Установить
                </a>
              ) : (
                <p className="field-hint">Ссылка для установки пока не добавлена.</p>
              )}
              <a className="back" href={`#/app/${app.id}`}>Подробнее о приложении →</a>
            </article>
          );
        })}
      </div>
    </section>
  );
}
