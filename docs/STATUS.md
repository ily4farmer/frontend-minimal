# Статус

Снимок источника на 2026-12-17: `frontend-minimal/main`, commit `c82a9e5f8110269f57e76b89e8cf8fe54b25ae7a`. До импорта документации существовала только ветка `main` без отметки защиты. Попытка создать `dev` через ChatGPT GitHub integration вернула 403; миграция передана локальному Codex. После импорта проверь фактическую ветку, HEAD и рабочее дерево.

Имеются Rsbuild/Rspack, Module Federation, Biome, Husky/Commitlint, Docker/Nginx, Rsbuild Skill. В исходном снимке нет FSD Skill, Steiger, Vitest, CI workflow и скриптов `typecheck`/`test`. Найдены остатки Auth и импорт отсутствующего Register. Сборка, тесты, архитектурные и типовые проверки не запускались при удалённом аудите.

Активный план: [001 — Boilerplate foundation](plans/active/001-boilerplate-foundation.md). Детальный прогресс и результаты хранятся только там. Текущий статус: документация подготовлена к локальному импорту; выполнение плана не подтверждено.
