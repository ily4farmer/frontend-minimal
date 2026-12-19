# Module Federation

## Что экспортирует сборка

[Конфигурация](../config/module-federation.config.ts) объявляет контейнер
`minimal`, файл `remoteEntry.js` и модуль `./MinimalUp`. Его
[точка входа](../src/exposes/MinimalUp.ts) экспортирует React App по умолчанию.
Standalone-цепочка `src/index.tsx → src/bootstrap.tsx → App` создаёт один
React root. При федеративном импорте App монтируется в дереве Host.

React и React DOM согласовываются через `singleton: true`, `strictVersion: true`
и диапазоны из `package.json`. React Router остаётся локальным в каждой сборке,
поэтому у каждого приложения свой Router context. App использует
`CustomRouter` и декларативные `Routes`, Error Boundary, Suspense, TanStack Query
и Ant Design Provider.

## Навигация

В standalone App использует `baseURL = '/'` и браузерную history из
`AppHistoryService`. Host передаёт в App тот же экземпляр `history` и полный
`baseURL`. Например, Host может сопоставить `minimal/*` под `/workspace`
и передать `baseURL="/workspace/minimal"`. При вложении продолжай полный путь
и передавай history дальше. `CustomRouter` подписывается на переданную history,
учитывает её текущий адрес и снимает подписку при размонтировании.
Опциональный `onSuccess` присутствует в типе props для совместимости
с существующими потребителями и сейчас не используется.

## Загрузка и поставка

Входные параметры [FederatedComponent](../src/app/FederatedComponent/FederatedComponent.tsx)
включают `remoteUrl`, `scope`, `module` и передаваемые в remote `props`.
Для этой сборки соответствующие значения — доверенный URL до
`remoteEntry.js`, `minimal` и `./MinimalUp`. Загрузчик использует
низкоуровневый контейнер `init/get`, кеширует promises и ожидает default export
функции или класса React. Ошибки сети допускают повторную попытку. Ошибку scope
после исполнения скрипта исправляют в конфигурации с перезагрузкой документа.

Публикуй entry вместе с чанками, CSS и шрифтами. [nginx](../nginx.conf) отдаёт
JS с корректным ответом для статики, revalidate для entry и SPA fallback для
маршрутов. Храни хешированные чанки, на которые ещё ссылаются опубликованные
entry. При HTTPS используй совместимые с политикой Host адреса.

Проверки этого репозитория собирают entry и рендерят App с переданной history.
Интеграцию с конкретным Host проверяют отдельным запуском обеих сборок.
См. [Module Federation в Rsbuild](https://rsbuild.rs/guide/advanced/module-federation).
