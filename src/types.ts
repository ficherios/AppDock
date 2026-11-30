export type Step = { title: string; text: string; image?: string; tip?: string };
export type Video = { title: string; src: string; poster?: string };
export type InstallType = 'appstore' | 'testflight' | 'web' | 'ota' | 'none';
export type AppItem = {
  id: string; name: string; description: string; category: string;
  version: string; size: string; ios: string;
  icon: { from: string; to: string; glyph: string; src?: string };
  install: { type: InstallType; url?: string; manifest?: string; warning?: string };
  videos?: Video[]; screenshots?: string[]; steps: Step[]; faq?: { q: string; a: string }[];
};
export const CATEGORIES = ['Социальные сети', 'Музыка и видео', 'Полезные приложения', 'Инструменты', 'Развлечения', 'Другие приложения'];
