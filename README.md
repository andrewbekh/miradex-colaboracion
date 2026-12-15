# MIRADEX España, раздел «Colaboración»

Хаб `/colaboracion`, лендинги форматов сотрудничества и отраслевые страницы. Astro, статический сайт.

Посмотреть: https://andrewbekh.github.io/miradex-colaboracion/colaboracion/

## Запуск
```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # сборка в dist/
npm run test:form  # проверка формы (нужен запущенный dev)
```

## Язык
Сейчас весь текст на русском, для согласования с клиентом. Тексты лежат в `src/data`: `ui.ts` (интерфейс), `hub.ts`, `landings/*.ts`, `scenarios.ts`, `sectors.ts`, `shared.ts`, `nav.ts`. Испанская версия: перевод этих файлов.

## Что где лежит
* `src/styles/tokens.css`: все дизайн-токены (цвета, шрифты, отступы, скругления).
* `src/components/`: общие компоненты (заголовок с паттерном, баннеры, форма, попап, FAQ и другие).
* `src/data/`: сценарии, навигация, контакты (`site.ts`), общие факты и FAQ.
* `src/pages/colaboracion/`: хаб (`index.astro`), маршрут лендингов форматов (`[slug].astro`) и отраслевых страниц (`para/[sector].astro`, данные в `src/data/sectors.ts`).
* `src/components/LandingPage.astro`: один шаблон для всех лендингов, порядок блоков задаётся в данных.

## Публикация на GitHub Pages
В репозитории есть `.github/workflows/deploy.yml`: после пуша в `main` сайт собирается и публикуется на `https://<user>.github.io/<repo>/`. В настройках репозитория: Settings, Pages, Source: GitHub Actions.

## Перед запуском
* Поставить `site.draft = false` в `src/data/site.ts` и убрать `public/robots.txt` (сейчас все страницы закрыты от индексации).
* Заполнить контакты, WhatsApp, endpoint формы и ссылку на политику конфиденциальности (`src/data/site.ts`).
