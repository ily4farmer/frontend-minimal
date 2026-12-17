# frontend-minimal

Самостоятельный шаблон микрофронтенда на React и Rsbuild.

## Запуск

Используй Node.js 24 и pnpm версии из поля `packageManager` в `package.json`.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Dev-сервер слушает `http://127.0.0.1:3003`. Порт можно задать через `FRONTEND_PORT`. Если задан `BACKEND_DOMAIN`, dev-сервер проксирует `/api/*` на этот адрес и снимает префикс `/api`. Стартовый экран работает без API.

```bash
pnpm lint
pnpm lint:architecture
pnpm typecheck
pnpm test
pnpm build
pnpm preview
```

Главная открывается по `/`. Неизвестный маршрут показывает страницу 404. Rsbuild создаёт `dist/index.html`, `dist/remoteEntry.js` и файлы приложения в `dist/static/`.

## Module Federation

Контейнер `minimal` экспортирует React-приложение по ключу `./MinimalApp`. Встроенное приложение получает полный `baseURL` и общий с родителем экземпляр `history`. Самостоятельный запуск создаёт собственную историю и React root. Подробности — в [контракте Module Federation](docs/contracts/MODULE_FEDERATION.md).

## Документация проекта

- [Архитектура](docs/ARCHITECTURE.md)
- [Инженерные стандарты](docs/standards/CODE_QUALITY.md)
- [Проверки](docs/standards/TESTING.md)
- [Статус и активный план](docs/STATUS.md)
