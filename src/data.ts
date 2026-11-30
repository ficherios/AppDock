import type { AppItem } from './types';
// Каждый JSON из src/data/apps подхватывается автоматически
const mods = import.meta.glob('./data/apps/*.json', { eager: true, import: 'default' }) as Record<string, AppItem>;
export const APPS: AppItem[] = Object.values(mods).sort((a, b) => a.name.localeCompare(b.name, 'ru'));
// Полный URL остаётся как есть, относительный путь берётся из R2 (VITE_MEDIA_BASE)
export const media = (p?: string) =>
  !p ? '' : /^https?:\/\//.test(p) ? p : ((import.meta.env.VITE_MEDIA_BASE as string) || '') + '/' + p.replace(/^\//, '');
