# Git and CI

Целевая политика; до настройки GitHub она не является технически принудительной. Репозиторий Minimal — публичный; по исходному снимку только main, защита не подтверждена как настроенная.

## Ветки и PR

- `main` — стабильный шаблон, `dev` — интеграция. `feature/<subject>` и `fix/<subject>` от `dev`. Не создавать ветки от устаревшего HEAD. Сначала проверить status, branch и ref; не перезаписывать рабочее дерево пользователя. Начальная миграция: `feature/boilerplate-foundation` от `dev`, созданной от актуального `main`.
- PR feature/fix → dev: squash merge; dev → main: merge commit (не squash долгоживущей ветки). Релизный PR — отдельное решение владельца. Не удалять dev/main. Удалять только завершённую короткую ветку после разрешения/merge.
- Conventional Commits (`feat`, `fix`, `refactor`, `docs`, `test`, `ci`, `chore` и т.д.): `refactor(router): preserve parent history`. Сохранять Husky и Commitlint. Локальные hooks полезны, но не гарантируют выполнение CI (например, API-коммиты их не запускают).
- Commit/push/PR только после разрешения; владелец оставляет merge за собой. Не выполнять force push, reset, rebase или изменять чужую историю. PR описывает scope, причины, тесты/CI, известные ограничения и ссылку на активный план. Не ставить зелёный статус вручную. Не публиковать секреты.

## CI (GitHub Actions)

Файл `.github/workflows/ci.yml`. Один job со стабильным именем, например `frontend-quality`. События: pull_request в dev/main и push в dev/main. На PR проверять предполагаемый merge (обычный pull_request checkout), не использовать pull_request_target для выполнения недоверенного кода. Node 24 (согласован с Dockerfile), закреплённая точная версия pnpm в `packageManager`, setup actions — проверенные официальные с полным commit SHA (не придумывать SHA). `pnpm install --frozen-lockfile`, затем пять команд из TESTING.md. Не использовать continue-on-error, условное пропускание обязательных проверок или path filters, оставляющие обязательный check pending. Минимальные права `contents: read`; обычный CI без секретов, без деплоя, без токенов записи. При необходимости отключать локальную установку Husky в CI штатным `HUSKY=0`, не обходя сами CI-проверки. Проверить lockfile чистой установкой. Кеширование опционально после проверки, не обязательно на старте.

## Защита веток (владелец)

После появления первого настоящего CI check настроить rulesets/branch protection для dev и main: PR обязателен, обязательный фактический status check CI, up-to-date перед merge, разрешённые дискуссии, запрет force push и удаления, ограничения bypass (в том числе для админов, где доступно). Не требовать стороннего approval, пока владелец работает один и не может одобрить собственный PR. Не включать require linear history при согласованном merge commit dev → main. Не включать auto-merge. Проверить, что доступны оба нужных способа merge. GitHub может не позволить ограничить base branch только dev штатной настройкой: соблюдать правило в workflow процесса, не обещать техническое ограничение без проверки.

Если CI не появился на первом PR, проверить настройки Actions и события. Не ослаблять защиту для обхода проблемы; согласовать bootstrap CI отдельно, если необходимо. Изменения CI/permissions/rulesets требуют согласования; GitHub integration может не иметь admin прав. Владелец включает защиту вручную, если доступ агента отсутствует. Проверить её фактически после настройки, не утверждать заранее.

CD, Registry, Timeweb, публикация образов для реальных приложений — отдельная будущая задача. Minimal не деплоится.

Справка: [GitHub protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches), [merge methods](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/about-merge-methods-on-github), [Actions security](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions), [pnpm install](https://pnpm.io/cli/install).
