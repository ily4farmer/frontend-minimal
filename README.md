# frontend-minimal

Основа для независимого React-микрофронтенда на Rsbuild и Module Federation.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Standalone-приложение доступно на `http://127.0.0.1:3002`.
`FRONTEND_PORT` меняет порт разработки. Dev-сервер пересылает `/api/*`
на `BACKEND_DOMAIN` (по умолчанию `http://127.0.0.1:4000`) и снимает префикс.
Стартовая страница работает без backend.

`pnpm build` собирает standalone и `dist/remoteEntry.js`. Для просмотра
сборки используй `pnpm preview`, для полного локального контроля — `pnpm verify`.

- [Архитектура](docs/ARCHITECTURE.md)
- [Подключение в Host и поставка](docs/MODULE_FEDERATION.md)
- [Команды разработки и проверки](docs/TESTING.md)
- [Инструкции для Codex](AGENTS.md)
