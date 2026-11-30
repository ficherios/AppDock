# AppDock: каталог приложений для iPhone

Стек: React + TypeScript + Vite, чистый CSS (без Tailwind: меньше зависимостей и быстрее на iPhone), Lucide Icons. Роутинг через HashRouter, поэтому GitHub Pages не отдаёт 404 при обновлении страницы.

## Структура
- `src/data/apps/*.json`: по файлу на приложение, подхватываются автоматически
- `src/pages.tsx`: Главная, Каталог, страница приложения, Инструкция/FAQ, 404
- `src/components/ui.tsx`: карточка, иконка, видеоплеер, избранное
- `src/data.ts`: загрузка JSON и сборка ссылок на файлы из R2
- `.github/workflows/deploy.yml`: автодеплой на GitHub Pages

## Запуск
```
npm install
cp .env.example .env   # при необходимости укажите адрес R2
npm run dev            # разработка
npm run build          # продакшен-сборка в dist/
```

## Добавить приложение
Скопируйте любой файл из `src/data/apps/`, измените `id` (латиница, уникальный) и поля, затем `git push`. Карточка появится сама.
- `install.type`: `appstore`, `testflight`, `web`, `ota` (свой manifest.plist, поле `manifest`) или `none` (покажет «ссылка недоступна»).
- `install.warning`: предупреждение, если у сборки нет нормальной подписи или она временная.
- `videos`: список `{title, src}`, можно несколько. `src` может быть полным URL или путём в R2 (`videos/app/1.mp4`).
- `icon`: градиент и символ, либо `src` с картинкой.

## Cloudflare R2 (для видео и больших файлов)
1. Cloudflare → R2 → Create bucket (например `appdock-media`). Для включения R2 может потребоваться привязать карту, а бесплатные лимиты (около 10 ГБ хранилища и квоты на операции) сверьте на странице тарифов R2 до загрузки.
2. Bucket → Settings → Public access: включите `r2.dev` (для теста) или подключите свой домен (лучше для продакшена).
3. Bucket → Settings → CORS: разрешите `GET`/`HEAD` с адреса вашего сайта.
4. Загрузите MP4 (кодек H.264/AAC, `-movflags +faststart`, чтобы iPhone начинал воспроизведение сразу).
5. Адрес бакета задайте в `.env` как `VITE_MEDIA_BASE`, а на GitHub: Settings → Secrets and variables → Actions → Variables. Смена хранилища = смена одной переменной.

## Публикация на GitHub Pages
1. Создайте репозиторий, `git push` в ветку `main`.
2. Settings → Pages → Source: **GitHub Actions**.
3. Сайт откроется по HTTPS на `https://USER.github.io/REPO/`. Свой домен: Settings → Pages → Custom domain.

Ограничения Pages: сайт до ~1 ГБ, мягкий лимит трафика ~100 ГБ/мес. Поэтому видео и файлы лежат в R2.

## О безопасности и установке
Сайт не собирает Apple ID и пароли. Кнопка установки ведёт только на App Store, TestFlight или веб-версию. Прямую ссылку на `.ipa` iOS без подходящей подписи не установит, поэтому такого режима здесь нет.
