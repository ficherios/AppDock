import { useMemo, useState } from 'react';
import { Download, Plus, Trash2, Copy, Eye, ShieldCheck } from 'lucide-react';
import { CATEGORIES, type AppItem, type Step, type Video } from './types';
import { BundleAdmin } from './Sets';

const slug = (s: string) => s.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'new-app';
const emptyStep = (): Step => ({ title: '', text: '' });

export function Admin() {
  const [name, setName] = useState('');
  const [id, setId] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [version, setVersion] = useState('1.0');
  const [size, setSize] = useState('—');
  const [ios, setIos] = useState('15.0');
  const [iconUrl, setIconUrl] = useState('');
  const [glyph, setGlyph] = useState('A');
  const [manifest, setManifest] = useState('');
  const [warning, setWarning] = useState('Установка доступна только для сборок с подходящей подписью и профилем распространения.');
  const [videoTitle, setVideoTitle] = useState('Видеоинструкция');
  const [videoUrl, setVideoUrl] = useState('');
  const [steps, setSteps] = useState<Step[]>([emptyStep()]);
  const [screenshots, setScreenshots] = useState('');
  const [faq, setFaq] = useState(false);
  const [notice, setNotice] = useState('');

  const validManifest = /^https:\/\//i.test(manifest.trim()) && manifest.trim().toLowerCase().endsWith('.plist');
  const app: AppItem = useMemo(() => ({
    id: id.trim() || slug(name), name: name.trim(), description: description.trim(), category,
    version: version.trim(), size: size.trim(), ios: ios.trim(),
    icon: { from: '#38bdf8', to: '#2dd4bf', glyph: glyph.trim() || 'A', ...(iconUrl.trim() ? { src: iconUrl.trim() } : {}) },
    install: { type: 'ota', ...(manifest.trim() ? { manifest: manifest.trim() } : {}), ...(warning.trim() ? { warning: warning.trim() } : {}) },
    ...(videoUrl.trim() ? { videos: [{ title: videoTitle.trim() || 'Видеоинструкция', src: videoUrl.trim() } as Video] } : {}),
    ...(screenshots.trim() ? { screenshots: screenshots.split('\n').map(x => x.trim()).filter(Boolean) } : {}),
    steps: steps.filter(s => s.title.trim() || s.text.trim()).map(s => ({ ...s, title: s.title.trim(), text: s.text.trim() })),
    ...(faq ? { faq: [{ q: 'Как установить приложение?', a: 'Откройте страницу в Safari на iPhone и нажмите «Установить». Установка возможна только при корректной подписи и подходящем профиле распространения.' }] } : {})
  }), [id,name,description,category,version,size,ios,iconUrl,glyph,manifest,warning,videoTitle,videoUrl,steps,screenshots,faq]);
  const json = JSON.stringify(app, null, 2);
  const download = () => {
    if (!name.trim() || !description.trim() || !validManifest) { setNotice('Заполните название, описание и укажите HTTPS-ссылку, заканчивающуюся на .plist.'); return; }
    if (!app.steps.length) { setNotice('Добавьте хотя бы один шаг инструкции.'); return; }
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = `${app.id}.json`; a.click(); URL.revokeObjectURL(url);
    setNotice(`Файл ${app.id}.json создан. Поместите его в src/data/apps/ и опубликуйте изменения.`);
  };
  const copy = async () => { try { await navigator.clipboard.writeText(json); setNotice('JSON скопирован в буфер обмена.'); } catch { setNotice('Не удалось скопировать. Используйте кнопку скачивания.'); } };
  return <section className="admin-page">
    <div className="admin-heading"><div><span className="tag">Управление каталогом</span><h1>Добавить приложение</h1><p className="lead">Заполни данные — AppDock подготовит JSON-файл для каталога.</p></div><div className="admin-mark"><ShieldCheck size={26}/></div></div>
    <div className="admin-layout"><form className="admin-form" onSubmit={e => { e.preventDefault(); download(); }}>
      <div className="admin-panel"><h2>Основная информация</h2>
        <div className="form-grid"><label>Название *<input value={name} onChange={e => {setName(e.target.value); if (!id) setId(slug(e.target.value));}} placeholder="Например, My App" required /></label>
        <label>ID приложения<input value={id} onChange={e => setId(slug(e.target.value))} placeholder="my-app" /></label>
        <label className="wide">Описание *<textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Коротко расскажи о приложении" required rows={3}/></label>
        <label>Категория<select value={category} onChange={e => setCategory(e.target.value)}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
        <label>Версия<input value={version} onChange={e => setVersion(e.target.value)} placeholder="1.0" /></label>
        <label>Размер<input value={size} onChange={e => setSize(e.target.value)} placeholder="120 MB" /></label>
        <label>Минимальная iOS<input value={ios} onChange={e => setIos(e.target.value)} placeholder="15.0" /></label></div>
      </div>
      <div className="admin-panel"><h2>Иконка приложения</h2><div className="form-grid"><label className="wide">URL изображения<input type="url" value={iconUrl} onChange={e => setIconUrl(e.target.value)} placeholder="https://example.com/icon.png" /></label><label>Буква или символ<input value={glyph} maxLength={3} onChange={e => setGlyph(e.target.value)} /></label></div></div>
      <div className="admin-panel"><h2>Установка через manifest.plist</h2><label>HTTPS-ссылка на manifest.plist *<input type="url" value={manifest} onChange={e => setManifest(e.target.value)} placeholder="https://example.com/app/manifest.plist" required /></label><p className={validManifest ? 'field-hint good' : 'field-hint'}>{validManifest ? '✓ Похоже на корректный HTTPS-адрес манифеста' : 'Укажи полный HTTPS-адрес, заканчивающийся на .plist'}</p><label>Предупреждение для пользователя<textarea rows={2} value={warning} onChange={e => setWarning(e.target.value)} /></label><div className="notice"><ShieldCheck size={18}/> Ссылка создаёт команду установки iOS. Она не подписывает IPA и не обходит требования Apple к сертификату и профилю.</div></div>
      <div className="admin-panel"><h2>Видео и материалы</h2><div className="form-grid"><label>Название видео<input value={videoTitle} onChange={e => setVideoTitle(e.target.value)} /></label><label>URL видео MP4<input type="url" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} placeholder="https://.../guide.mp4" /></label><label className="wide">Ссылки на скриншоты (по одной на строку)<textarea rows={3} value={screenshots} onChange={e => setScreenshots(e.target.value)} placeholder="https://.../screen1.png" /></label></div></div>
      <div className="admin-panel"><div className="panel-title"><h2>Шаги инструкции</h2><button type="button" className="btn ghost small" onClick={() => setSteps([...steps, emptyStep()])}><Plus size={16}/> Добавить шаг</button></div>{steps.map((s,i)=><div className="step-editor" key={i}><div className="panel-title"><b>Шаг {i+1}</b>{steps.length>1&&<button type="button" className="icon-btn" aria-label="Удалить шаг" onClick={()=>setSteps(steps.filter((_,k)=>k!==i))}><Trash2 size={16}/></button>}</div><label>Заголовок<input value={s.title} onChange={e=>setSteps(steps.map((x,k)=>k===i?{...x,title:e.target.value}:x))} placeholder="Откройте Safari" /></label><label>Описание<textarea rows={2} value={s.text} onChange={e=>setSteps(steps.map((x,k)=>k===i?{...x,text:e.target.value}:x))} placeholder="Что нужно сделать пользователю" /></label><label>Изображение шага (необязательно)<input value={s.image||''} onChange={e=>setSteps(steps.map((x,k)=>k===i?{...x,image:e.target.value}:x))} placeholder="https://.../step.png" /></label><label>Подсказка (необязательно)<input value={s.tip||''} onChange={e=>setSteps(steps.map((x,k)=>k===i?{...x,tip:e.target.value}:x))} /></label></div>)}</div>
      <div className="admin-panel"><label className="checkline"><input type="checkbox" checked={faq} onChange={e=>setFaq(e.target.checked)}/> Добавить стандартный FAQ об установке</label></div>
      <div className="admin-actions"><button className="btn" type="submit"><Download size={17}/> Скачать JSON</button><button className="btn ghost" type="button" onClick={copy}><Copy size={17}/> Копировать JSON</button></div>
      {notice && <p className="msg" role="status">{notice}</p>}
    </form>
    <aside className="admin-preview"><div className="admin-panel sticky-preview"><div className="panel-title"><h2>Предпросмотр</h2><Eye size={18}/></div><div className="preview-app"><div className="preview-icon">{iconUrl ? <img src={iconUrl} alt=""/> : glyph || 'A'}</div><div><h3>{name || 'Название приложения'}</h3><span className="tag">{category}</span></div></div><p>{description || 'Описание приложения появится здесь.'}</p><div className="preview-meta"><span>Версия <b>{version || '—'}</b></span><span>Размер <b>{size || '—'}</b></span><span>iOS <b>{ios || '—'}+</b></span></div><div className="preview-install">Установить <span>↗</span></div><small>Кнопка установки появится на публичной странице приложения после публикации JSON.</small></div></aside></div>
    <BundleAdmin />
  </section>;
}
