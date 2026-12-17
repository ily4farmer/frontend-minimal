# Статус

Снимок источника на 2026-12-17: `frontend-minimal/main`, commit `c82a9e5f8110269f57e76b89e8cf8fe54b25ae7a`. До импорта документации существовала только ветка `main` без отметки защиты. Попытка создать `dev` через ChatGPT GitHub integration вернула 403; миграция передана локальному Codex. После импорта проверь фактическую ветку, HEAD и рабочее дерево.

В локальной ветке `feature/boilerplate-foundation` подготовлен нейтральный стартовый экран и удалены остатки Auth. Module Federation экспортирует `minimal/./MinimalApp`. Проект содержит официальный FSD Skill, Steiger, строгий TypeScript, Biome, тест App в Vitest и workflow CI.

Активный план: [001 — Boilerplate foundation](plans/active/001-boilerplate-foundation.md), статус `ready-for-review`. Чистая установка с frozen lockfile и все пять проверок прошли на Windows с Node 24. Для GitHub Actions ещё нет опубликованного результата. Детальные проверки, ограничения и шаги приёмки описаны в плане.
