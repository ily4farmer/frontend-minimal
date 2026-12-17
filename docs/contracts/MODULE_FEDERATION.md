# Module Federation — контракт проекта

Утверждённые инварианты, основанные на статическом аудите `frontend-minimal` и конфигураций Host/Auth. Реализация на исходном снимке имеет отклонения, указанные ниже. Это проектный контракт, не универсальная гарантия Module Federation.

## Публичный интерфейс

React App экспортируется по умолчанию через `src/exposes/<Domain>App.ts`. `exposes` — тонкая техническая граница, не место для бизнес-логики. Каждый remote имеет уникальный scope (`name` и `library.name` согласованы), `library.type: 'var'`, файл `remoteEntry.js`, явно названный ключ `./<Domain>App`. Встроенное приложение рендерится в существующем React tree, без второго createRoot. Standalone bootstrap — единственная точка создания root при отдельном запуске. Не заменять механизм на iframe, mount/unmount API или экспорт RouteObject без утверждённой миграции.

| Repo | Scope | Export сейчас | Цель |
|---|---|---|---|
| frontend (Host) | host | ./FrontendApp | без изменения |
| frontend-auth | auth | ./AuthApp | без изменения |
| frontend-minimal | minimal | ./MinimalUp | ./MinimalApp (согласованный cleanup шаблона, не реального remote) |

В исходном коде `App` имеет optional `baseURL`, `history`, `onSuccess` (Auth-остаток в Minimal). Для маршрутизируемого подключения родитель обязан передавать полный basename и тот же используемый им объект `BrowserHistory`; optional props нужны standalone. `onSuccess` не является общим контрактом и удаляется из Minimal; не обещать его поведение в Auth.

## Shared и независимость

В текущем config `shared` только `react` и `react-dom`: `singleton: true`, `strictVersion: true`, `requiredVersion` из package dependencies. Сохранять это и проверять реальную совместимость версий при обновлении. React Router локален в каждой сборке для независимых router contexts; Zustand, TanStack Query, Ant Design, Axios, history — локальные зависимости. QueryClient/store/providers принадлежат своему приложению. Не добавлять библиотеки в shared, не ослаблять strictVersion, не импортировать исходники соседей. Общий объект history — переданный runtime-контракт, а не общая библиотека state.

## Navigation

Родитель матчит `auth/*` (пример), передаёт `baseURL='/auth'` и history; child `CustomRouter` использует basename и текущие location/action, подписку на переданный history с cleanup. Child routes относительны basename. Для вложенных remotes полный путь вычисляется из родительского baseURL и сегмента, а не из глобального `/`. Back/Forward, прямой URL, refresh и смена location должны сохранять согласованность. В standalone используется собственный history; в embedded не создавать и не синхронизировать второй браузерный history. Не заменять локальные Router на общий без изменения контракта.

Исходное отклонение: `src/shared/lib/services/appHistory.ts` создаёт history при загрузке модуля; `historyPush` опирается на статический `/`. План 001 должен проверить места использования, ленивое создание standalone history и построение вложенного basename; сохранить API либо согласовать изменение. Host и Auth сейчас не менять. `CustomRouter` Minimal подписывается через useLayoutEffect, актуализирует состояние после подписки и отписывается при cleanup — сохранить эти свойства.

## Loader

В снимке: `src/app/FederatedComponent/FederatedComponent.utils.ts`, `.hooks.ts`, `.tsx`, `index.ts`. Низкоуровневый loader не зависит от React; adapter проверяет default export (функция/класс; не обещать поддержку всех типов React-компонентов); компонент управляет loading/error/retry/Suspense/ErrorBoundary. Не заменять механизм ради сокращения кода. Инварианты:

- Доверенный HTTP(S) URL из конфигурации; допускается root-relative same-origin. Не принимать пользовательский URL, credentials, произвольный протокол; loader нормализует URL и удаляет fragment. Проверка синтаксиса URL не означает проверку доверия. Remote JS выполняется с правами страницы, это не sandbox.
- Общий документный кеш `window.__avitoFederationCache__` координирует независимые копии loader. Привязка scope↔URL однозначна, существующий чужой global не перезаписывать. Параллельная загрузка переиспользует Promise. Ошибка загрузки освобождает безопасно неиспользованный scope; если скрипт уже исполнился, но scope неверен, сохранить reservation и требовать reload после исправления конфигурации.
- Инициализировать default share scope (`__webpack_init_sharing__`, `__webpack_share_scopes__`), затем container.init; не дублировать инициализацию и не использовать другой shareScope для того же контейнера. Получить factory через container.get, выполнить и кешировать модуль по URL/scope/module; неуспешные module promises можно повторить. Не глотать ошибки.
- React adapter не применяет устаревший результат после смены запроса/размонтирования; повторная попытка сбрасывает применимое состояние, error boundary изолирует ошибки рендера в пределах своих возможностей. Не обещать, что error boundary ловит любой async/event handler error. Проблема scope mismatch не исправляется простым retry.

## Build / публикация

Rsbuild/Rspack: dist, `assetPrefix: 'auto'` для remote chunks, HTML publicPath `/` для standalone SPA fallback, contenthash в JS/CSS/images. Nginx внутри контейнера слушает 80; внешняя TLS/HTTP2 маршрутизация — центральный Nginx реальных приложений. Minimal не добавлять в инфраструктуру. `remoteEntry.js` и index.html — revalidation/no-cache; существующая хешированная статика — immutable 1 year; отсутствующая статика — настоящий 404/no-store, не HTML fallback. Проверить реальные response headers при изменениях. Сохранить выдачу remote JS/CSS/font и необходимый CORS в рамках согласованной конфигурации. Не ослаблять политику безопасности; хранить старые chunks на rollout — требование к будущему CD, не реализовано текущим шаблоном. Production sourcemap policy отдельно согласовать.

## Проверки контракта

При затрагивании интеграции: standalone; embed с переданной history (не создавать второй root/history); прямой и вложенный URL, reload, Back/Forward; повторное открытие и параллельная загрузка; недоступный remote и retry; неверный scope/module; несовместимые shared deps; отсутствие stale update; реальная загрузка remoteEntry и chunks, корректный MIME/cache/404. Проверки в настоящем Host — отдельное окружение, не утверждать их прохождение по одному smoke test. Не подключать Minimal в рабочий Host ради этой задачи.

Справочники: [Module Federation](https://module-federation.io/), [Rspack](https://rspack.rs/), [Rsbuild](https://rsbuild.rs/), [React Router](https://reactrouter.com/). Сверять API по установленной версии. Изменения этого контракта, config, loader, routing primitives, exposes, bootstrap, providers и deployment semantics — только в согласованных границах.
