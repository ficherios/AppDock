import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Copy, Download, Package, MessageCircle, ShieldCheck, Trash2 } from 'lucide-react';
import { APPS, media } from './data';

type SavedSet = {
  id: string;
  name: string;
  apps: string[];
  contact: string;
  appleId: string;
  password: string;
  instructions: string;
  createdAt: string;
};

const API = '/.netlify/functions/sets';

export function BundleAdmin() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [appleId, setAppleId] = useState('');
  const [password, setPassword] = useState('');
  const [instructions, setInstructions] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const [sets, setSets] = useState<SavedSet[]>([]);
  const [loadingSets, setLoadingSets] = useState(true);
  const [busy, setBusy] = useState(false);

  const toggle = (id: string) => {
    setSelected(current =>
      current.includes(id) ? current.filter(x => x !== id) : [...current, id]
    );
  };

  const loadSets = async () => {
    setLoadingSets(true);
    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'list' }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Не удалось загрузить наборы');
      setSets(Array.isArray(result.sets) ? result.sets : []);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Ошибка загрузки наборов');
    } finally {
      setLoadingSets(false);
    }
  };

  useEffect(() => {
    void loadSets();
  }, []);

  const createLink = async () => {
    if (!name.trim()) {
      setNotice('Укажи название набора.');
      return;
    }
    if (!selected.length) {
      setNotice('Выбери хотя бы одно приложение.');
      return;
    }

    setBusy(true);
    setNotice('');
    setShareUrl('');
    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          name: name.trim(),
          apps: selected,
          contact: contact.trim(),
          appleId: appleId.trim(),
          password,
          instructions: instructions.trim(),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Не удалось создать набор');

      const url = `${window.location.origin}${window.location.pathname}#/sets?id=${encodeURIComponent(result.set.id)}`;
      setShareUrl(url);
      setNotice('Набор сохранён. Скопируй индивидуальную ссылку и отправь другу.');
      await loadSets();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Ошибка создания набора');
    } finally {
      setBusy(false);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setNotice('Ссылка скопирована!');
    } catch {
      setNotice('Не удалось скопировать. Выдели ссылку и скопируй вручную.');
    }
  };

  const deleteSet = async (set: SavedSet) => {
    if (!window.confirm(`Удалить набор «${set.name}»? Его ссылка перестанет работать.`)) return;
    setNotice('');
    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', id: set.id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Не удалось удалить набор');
      setSets(current => current.filter(item => item.id !== set.id));
      setNotice('Набор удалён. Его ссылка больше не открывается.');
      if (shareUrl.includes(encodeURIComponent(set.id))) setShareUrl('');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Ошибка удаления набора');
    }
  };

  return (
    <div className="admin-panel bundle-admin">
      <h2><Package size={19} /> Создать набор приложений</h2>
      <p className="field-hint">Выбери приложения и создай индивидуальную ссылку для друга.</p>

      <label>
        Название набора
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Например, Для друга" />
      </label>
      <label>
        Контакт для связи
        <input value={contact} onChange={e => setContact(e.target.value)} placeholder="Например, https://t.me/username" />
      </label>
      <label>
        Apple ID для App Store
        <input value={appleId} onChange={e => setAppleId(e.target.value)} placeholder="example@email.com" />
      </label>
      <label>
        Пароль
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Не вводи пароль Apple Account" />
      </label>
      <label>
        Дополнительная инструкция
        <textarea value={instructions} onChange={e => setInstructions(e.target.value)} placeholder="Необязательные пояснения для друга" />
      </label>

      <div className="bundle-app-list">
        {APPS.map(app => (
          <label className="bundle-choice" key={app.id}>
            <input type="checkbox" checked={selected.includes(app.id)} onChange={() => toggle(app.id)} />
            <span>{app.name}</span>
            <small>{app.category}</small>
          </label>
        ))}
      </div>
      <p className="field-hint">Выбрано приложений: {selected.length}</p>
      <button className="btn" type="button" onClick={createLink} disabled={busy}>
        <Package size={17} /> {busy ? 'Сохраняю…' : 'Создать ссылку'}
      </button>

      {shareUrl && (
        <div className="bundle-result">
          <label>
            Индивидуальная ссылка на набор
            <input readOnly value={shareUrl} onFocus={e => e.currentTarget.select()} />
          </label>
          <button className="btn ghost" type="button" onClick={copyLink}>
            <Copy size={17} /> Скопировать ссылку
          </button>
        </div>
      )}

      {notice && <p className="msg" role="status">{notice}</p>}

      <div className="active-sets">
        <h2><Package size={19} /> Активные наборы</h2>
        {loadingSets ? (
          <p className="field-hint">Загружаю наборы…</p>
        ) : sets.length === 0 ? (
          <p className="field-hint">Пока нет сохранённых наборов.</p>
        ) : (
          <div className="active-set-list">
            {sets.map(set => {
              const url = `${window.location.origin}${window.location.pathname}#/sets?id=${encodeURIComponent(set.id)}`;
              return (
                <article className="active-set-item" key={set.id}>
                  <div>
                    <strong>{set.name}</strong>
                    <p className="field-hint">Приложений: {set.apps.length} · Создан: {new Date(set.createdAt).toLocaleDateString()}</p>
                    <input readOnly value={url} onFocus={e => e.currentTarget.select()} />
                  </div>
                  <div className="active-set-actions">
                    <button className="btn ghost" type="button" onClick={() => navigator.clipboard.writeText(url)}>
                      <Copy size={16} /> Копировать
                    </button>
                    <button className="btn ghost" type="button" onClick={() => void deleteSet(set)}>
                      <Trash2 size={16} /> Удалить
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        <button className="btn ghost" type="button" onClick={() => void loadSets()}>
          Обновить список
        </button>
      </div>
    </div>
  );
}

export function SetPage() {
  const [params] = useSearchParams();
  const id = params.get('id') || '';
  const [savedSet, setSavedSet] = useState<SavedSet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setSavedSet(null);

    if (!id) {
      setError('В ссылке отсутствует идентификатор набора.');
      setLoading(false);
      return;
    }

    fetch(`${API}?id=${encodeURIComponent(id)}`)
      .then(async response => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Набор не найден');
        return result as SavedSet;
      })
      .then(result => {
        if (!cancelled) setSavedSet(result);
      })
      .catch(err => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Не удалось загрузить набор');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [id]);

  const apps = useMemo(() => {
    const ids = savedSet?.apps || [];
    return ids
      .map(appId => APPS.find(app => app.id === appId))
      .filter((app): app is (typeof APPS)[number] => Boolean(app));
  }, [savedSet]);

  if (loading) {
    return <section className="nf"><h1>Загружаем ваш набор…</h1><p className="lead">Пожалуйста, подождите.</p></section>;
  }

  if (error || !savedSet || !apps.length) {
    return (
      <section className="nf">
        <h1>Набор не найден</h1>
        <p className="lead">{error || 'В наборе нет доступных приложений.'}</p>
      </section>
    );
  }

  const { name, contact, appleId, password, instructions } = savedSet;

  return (
    <section className="set-page">
      <div className="set-hero">
        <span className="tag">APPDOCK · ВАША ПОДБОРКА</span>
        <h1>Ваш набор готов!</h1>
        <p className="lead">Для вас подготовлен набор «{name}». Следуйте инструкции ниже, чтобы всё установить.</p>
        <div className="set-hero-count"><Package size={18} /> Приложений в наборе: {apps.length}</div>
      </div>

      <div className="set-instructions">
        <div className="set-section-heading">
          <span className="set-step-number">01</span>
          <div>
            <h2>Подготовка App Store</h2>
            <p>Перед установкой приложений проверьте настройки магазина.</p>
          </div>
        </div>
        <div className="set-guide-list">
          {[
            { title: 'Откройте App Store', text: 'Найдите приложение App Store на главном экране iPhone и откройте его.' },
            { title: 'Проверьте аккаунт', text: 'Нажмите на значок профиля в правом верхнем углу App Store.' },
            { title: 'Проверьте данные Apple Account', text: 'Убедитесь, что используете аккаунт, предназначенный для загрузки приложений. Не передавайте никому пароль и коды подтверждения.' },
            { title: 'Откройте поиск', text: 'Перейдите во вкладку поиска в App Store.' },
            { title: 'Найдите приложение', text: 'Введите название нужного приложения из списка ниже.' },
            { title: 'Откройте страницу приложения', text: 'Проверьте название и значок, чтобы выбрать правильное приложение.' },
            { title: 'Нажмите «Загрузить»', text: 'Подтвердите загрузку штатным способом на своём устройстве.' },
            { title: 'Повторите для остальных', text: 'Вернитесь к списку ниже и установите остальные приложения из набора.' },
          ].map((step, index) => (
            <article className="set-guide-card" key={step.title}>
              <span className="set-guide-index">{String(index + 1).padStart(2, '0')}</span>
              <div><h3>{step.title}</h3><p>{step.text}</p></div>
              <span className="set-guide-check">✓</span>
            </article>
          ))}
        </div>
      </div>

      {instructions && (
        <div className="set-info-card">
          <h2>Дополнительная инструкция</h2>
          <p>{instructions}</p>
        </div>
      )}

      <div className="set-info-grid">
        <article className="set-info-card">
          <MessageCircle size={23} />
          <h2>Свяжитесь со мной</h2>
          <p>Здесь будут указаны контактные данные для связи и получения помощи.</p>
          {contact ? (
            <a className="btn ghost" href={contact.startsWith('http') ? contact : `https://${contact}`} target="_blank" rel="noreferrer">Связаться</a>
          ) : <span className="set-placeholder-label">Контакт не указан</span>}
        </article>
        <article className="set-info-card">
          <ShieldCheck size={23} />
          <h2>Данные для App Store</h2>
          <p>Не передавайте пароль Apple Account или коды подтверждения.</p>
          {appleId ? (
            <div className="set-credential-row">
              <p><strong>Apple ID:</strong> {appleId}</p>
              <button className="btn ghost" type="button" onClick={() => void navigator.clipboard.writeText(appleId)}>
                <Copy size={16} /> Копировать
              </button>
            </div>
          ) : <span className="set-placeholder-label">Apple ID не указан</span>}
          {password && (
            <div className="set-credential-row">
              <p><strong>Пароль:</strong> {'•'.repeat(Math.min(password.length, 16))}</p>
              <button className="btn ghost" type="button" onClick={() => void navigator.clipboard.writeText(password)}>
                <Copy size={16} /> Копировать
              </button>
            </div>
          )}
        </article>
      </div>

      <div className="set-apps-section">
        <div className="set-section-heading">
          <span className="set-step-number">03</span>
          <div>
            <h2>Приложения из вашего набора</h2>
            <p>Выберите приложение и нажмите «Установить».</p>
          </div>
        </div>
        <div className="grid">
          {apps.map(app => {
            const installUrl = app.install.type === 'ota' && app.install.manifest
              ? `itms-services://?action=download-manifest&url=${encodeURIComponent(app.install.manifest)}`
              : app.install.url;
            const iconUrl = media(app.icon.src);
            return (
              <article className="card" key={app.id}>
                <div className="preview-app">
                  <div className="preview-icon">{iconUrl ? <img src={iconUrl} alt="" /> : app.icon.glyph}</div>
                  <div><h3>{app.name}</h3><span className="tag">{app.category}</span></div>
                </div>
                <p>{app.description}</p>
                {installUrl && app.install.type !== 'none' ? (
                  <a className="btn big" href={installUrl}><Download size={17} /> Установить</a>
                ) : <p className="field-hint">Ссылка для установки пока не добавлена.</p>}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
