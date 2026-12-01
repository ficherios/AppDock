import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Copy, Download, Package, Image as ImageIcon, MessageCircle, ShieldCheck } from 'lucide-react';
import { APPS, media } from './data';

export function BundleAdmin() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [appleId, setAppleId] = useState('');
  const [instructions, setInstructions] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  const [shareUrl, setShareUrl] = useState('');

  const toggle = (id: string) => {
    setSelected(current =>
      current.includes(id) ? current.filter(x => x !== id) : [...current, id]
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
    params.set('contact', contact.trim());
    params.set('appleId', appleId.trim());
    params.set('instructions', instructions.trim());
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
      <p className="field-hint">Выбери приложения и создай одну ссылку для друга.</p>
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

function ScreenshotPlaceholder({ label }: { label: string }) {
  return (
    <div className="set-screenshot-placeholder">
      <ImageIcon size={30} />
      <strong>{label}</strong>
      <span>Здесь будет скриншот</span>
    </div>
  );
}

export function SetPage() {
  const [params] = useSearchParams();
  const name = params.get('name') || 'Набор приложений';
  const contact = params.get('contact') || '';
  const appleId = params.get('appleId') || '';
  const instructions = `1. Откройте настройки iPhone и перейдите в раздел Apple ID.

2. Откройте «Контент и покупки».

3. Выйдите из текущего аккаунта App Store. Не выходите из iCloud.

4. Вернитесь в App Store.

5. Введите Apple ID, указанный в вашем наборе.

6. Подтвердите вход, следуя инструкциям на экране.

7. После входа найдите нужные приложения и установите их.

8. После завершения установки следуйте рекомендациям владельца набора.`;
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
            <h2>Подготовьте App Store</h2>
            <p>Перед началом установки выполните необходимые действия.</p>
          </div>
        </div>
        <div className="set-placeholder-grid">
          <ScreenshotPlaceholder label="Шаг 1" />
          <ScreenshotPlaceholder label="Шаг 2" />
        </div>

        <div className="set-section-heading">
          <span className="set-step-number">02</span>
          <div>
            <h2>Следуйте инструкции</h2>
            <p>Выполните действия по порядку, ориентируясь на изображения.</p>
          </div>
        </div>
        <div className="set-instruction-card">
          <ScreenshotPlaceholder label="Шаг 3" />
          <div>
            <h3>Выполните следующий шаг</h3>
            <p>Здесь будет подробное описание действия и дополнительная информация.</p>
          </div>
        </div>
        <div className="set-instruction-card">
          <ScreenshotPlaceholder label="Шаг 4" />
          <div>
            <h3>Завершите подготовку</h3>
            <p>Здесь появится пояснение к последнему шагу перед установкой приложений.</p>
          </div>
        </div>
      </div>

      <div className="set-info-grid">
        <article className="set-info-card">
          <MessageCircle size={23} />
          <h2>Свяжитесь со мной</h2>
          <p>Здесь будут указаны контактные данные для связи и получения помощи.</p>
          {contact ? <a className="btn ghost" href={contact.startsWith('http') ? contact : `https://${contact}`} target="_blank" rel="noreferrer">Связаться</a> : <span className="set-placeholder-label">Контакт не указан</span>}
        </article>
        <article className="set-info-card">
          <ShieldCheck size={23} />
          <h2>Данные для App Store</h2>
          <p>Здесь будут размещены необходимые данные и пояснения.</p>
          {appleId ? <p><strong>Apple ID:</strong> {appleId}</p> : <span className="set-placeholder-label">Apple ID не указан</span>}
          {instructions && <p>{instructions}</p>}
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
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
