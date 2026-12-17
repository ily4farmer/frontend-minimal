# Code quality

Обязательные требования к реализации и ревью. Цель — понятный, корректный код, а не формальное количество паттернов. Biome, TypeScript и Steiger не заменяют инженерную оценку.

## Читаемость и дизайн

- Реализуй согласованное поведение самым простым корректным способом. KISS/YAGNI, связные обязанности, композиция. Не создавай фабрики, сервисы, generic adapters, wrapper hooks и дополнительные файлы без объяснимой пользы. Не превращай DRY в преждевременную абстракцию. Не вводи лимиты строк ради метрик.
- Используй существующие API client, дизайн-токены, компоненты и инструменты; не изобретай формы, кеш или HTTP-клиент, когда существующие средства решают задачу. Не создавай параллельную архитектуру.
- Имена описывают предметную роль и результат. Предпочитай ясный поток выполнения, небольшие связные функции, ранние выходы там, где они упрощают логику. Комментарии объясняют причину/инвариант, а не пересказывают выражения. Не оставляй отладочный код, случайные заглушки, мёртвые ветки, закомментированный код.
- Не форматируй и не переименовывай несвязанные файлы. Сохраняй намеренные изменения пользователя. При рефакторинге применяй `refactoring`.

## Именование

- PascalCase обязателен для FSD-слайсов (`Register`, `Main`, `NotFound`, `Todo`, `User`, `CreatePost`), React-компонентов, их файлов и директорий. Это соглашение проекта. Слои и сегменты именуй в нижнем регистре (`app`, `pages`, `widgets`, `features`, `entities`, `shared`, `ui`, `model`, `api`, `lib`).
- Называй CSS Module по имени компонента (`UserCard.tsx` и `UserCard.module.css`). Имена custom hooks и ViewModel пиши в camelCase с префиксом `use`, например `useUser.ts` и `useProfileViewModel.ts`.
- Для API, store, моделей и общих типов используй предметное имя и принятый суффикс, например `todo.query.ts`, `todo.mutation.ts`, `todo-api.types.ts`, `todo.model.ts`, `todo.store.ts` и `todo.types.ts`.
- Публичный API слайса оформляй через явные экспорты в `index.ts`. Публикуй только то, что нужно потребителям. Не создавай barrel на весь слой.

## Декомпозиция и размещение компонентов

- Определи структуру компонентов до реализации. Для значимой задачи опиши компоненты, их обязанности и предполагаемые пути файлов в плане и сверь их с этим стандартом до утверждения плана.
- Корневой компонент страницы преимущественно собирает интерфейс. Очевидные самостоятельные функциональные блоки выделяй при проектировании. Критерий для выделения — самостоятельная обязанность и связность кода. Лимиты строк не применяются.
- Простую локальную логику интерфейса оставляй в компоненте, который ею владеет. Сложные сценарии выноси в ViewModel. Добавляй Zustand store и другие абстракции только при обоснованной необходимости.
- Каждый выделенный UI-компонент размещай в собственной PascalCase-директории. Держи в ней компонент, его CSS Module, нужные локальные типы, константы, утилиты и тесты. Добавляй `index.ts` с явным экспортом компонента. Корневой компонент страницы можно разместить непосредственно в `ui`.
- Не складывай несколько самостоятельных дочерних компонентов и их стили в плоскую директорию. Предметные правила и HTTP-запросы размещай в соответствующих сегментах. Создавай файлы и директории при наличии содержимого.

```text
pages/Register/
├── ui/
│   ├── RegisterForm/
│   │   ├── RegisterForm.tsx
│   │   ├── RegisterForm.module.css
│   │   └── index.ts
│   ├── RegisterPage.tsx
│   └── RegisterPage.module.css
└── index.ts
```

```ts
// ui/RegisterForm/index.ts
export { RegisterForm } from './RegisterForm';
```

```ts
// ui/RegisterPage.tsx
import { RegisterForm } from './RegisterForm';
```

## TypeScript

- Props React-компонентов объявляй через `interface`. Называй интерфейс `ComponentNameProps` без префикса `I`. Если props используются только внутри компонента, объявляй интерфейс рядом с ним.
- API-контракты, включая объектные `Request` и `Response`, объявляй через `type`. Используй `type` также для union, mapped и utility types. Для остальных типов следуй соглашениям соответствующего модуля.
- Глобальное правило Biome `useConsistentTypeDefinitions` со стилем `interface` конфликтует с соглашением об API-контрактах. Не включай его глобально.
- По умолчанию объявляй функции через `const` и стрелочную функцию. Используй `function` при технической необходимости, например для overload, generator или hoisting.
- Строгий режим; не ослабляй tsconfig. Проверяй типы установленной версии API. Вывод типов для очевидных локальных значений; явные важные контракты. Generics только для реальной связи типов. `unknown` и narrowing на недоверенной границе; типы не валидируют данные runtime.
- Не маскируй ошибки через `any`, `as unknown as`, необоснованный `as`, `!`, `@ts-ignore`, пустые catch или фиктивные значения. Обоснованное исключение должно быть узким, понятным и согласованным, если меняет обязательные проверки. `@ts-expect-error` может быть уместен в тесте типов.
- Учитывай отсутствующие/nullable поля, ключи и массивы; моделируй взаимоисключающие состояния через discriminated union, когда это исключает некорректные комбинации. Не вводи generics и сложные type-level abstractions ради внешней универсальности.

```ts
interface RegisterFormProps {
  titleId: string;
}
```

Нарушение соглашения о props:

```ts
type RegisterFormProps = {
  titleId: string;
};
```

## React и MVVM

Соблюдай [Rules of React](https://react.dev/reference/rules). Не мутируй props/state и данные хуков. Рендер чистый, действие пользователя — в обработчике; эффект — синхронизация с внешней системой. Производные значения вычисляй, не дублируй state. Не используй `JSON.stringify` как замену корректной зависимости эффекта без конкретного контракта равенства и анализа поведения. Следи за stale closures, очисткой подписок/таймеров, гонками, StrictMode, стабильными ключами. Не используй индекс как ключ изменяемого списка. Мемоизация оправдана реальной стоимостью/контрактом ссылок, не применяется повсеместно. Не удаляй её механически из существующего кода.

MVVM согласно [архитектуре](../ARCHITECTURE.md): UI не должен владеть сложной предметной логикой. ViewModel — custom hook, не монолитный объект и не обёртка над тривиальным значением. Не извлекай простой компонент в искусственный Model/ViewModel. Например, ``const fullName = `${firstName} ${lastName}`;`` в компоненте достаточно для отображения имени; отдельный hook и `useMemo` тут не нужны.

## Состояние и асинхронные операции

- Выбирай источник истины по архитектуре. В Zustand используй узкие селекторы и иммутабельные обновления. Серверные данные храни в TanStack Query. Черновик редактирования может иметь собственное состояние, если это нужно сценарию.
- Обрабатывай loading/error/empty/success, где они имеют смысл. Учитывай повторную отправку, пагинацию, отмену, устаревшие ответы, retry/rollback. Не проглатывай ошибки и не ретраивай неидемпотентную операцию без обоснования. Соблюдай контракт ошибок.

## Организация API

Размещай API в соответствующем FSD-слайсе. Запросы конкретной страницы остаются в её слайсе. Перенос в `shared` требует архитектурного обоснования.

```text
pages/Todo/
├── api/
│   ├── todo.query.ts
│   ├── todo.mutation.ts
│   ├── todo-api.types.ts
│   └── todo.keys.ts
├── model/
│   ├── todo.model.ts
│   └── useTodoListViewModel.ts
├── ui/
└── index.ts
```

Файл `todo.keys.ts` необязателен. Примеры ниже показывают структуру кода. Перед реализацией проверяй контракты backend и выбирай HTTP-методы, URL, параметры, поля ответов и опции TanStack Query, включая `enabled` и `placeholderData`, по фактическому контракту и сценарию.

### Query

Создавай именованные custom hooks в `*.query.ts`. Хук принимает типизированные параметры, использует `baseQuery<T>()` с типом ответа и возвращает результат `useQuery` напрямую. Ключ включает все параметры, влияющие на результат, в том числе пользовательский контекст, если он существенен.

```ts
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { baseQuery } from '@/shared/api';
import { API_PREFIX } from '@/shared/config';
import type { TodoGetListItemsRequest, TodoGetListItemsResponse } from './todo-api.types';

export const useTodoGetList = (params: TodoGetListItemsRequest) => {
  return useQuery({
    queryKey: ['todo', 'list', params],
    queryFn: () =>
      baseQuery<TodoGetListItemsResponse>(`${API_PREFIX}/todo/all-todos`, {
        method: 'POST',
        body: params,
      }),
    placeholderData: keepPreviousData,
  });
};
```

### Mutation

Создавай именованные custom hooks в `*.mutation.ts` и возвращай результат `useMutation` напрямую. Если операция изменила серверное состояние, обновляй или инвалидируй только относящиеся к ней данные внутри mutation hook. Подключай `useQueryClient` только если он нужен. Уведомления и пользовательские сценарии обрабатывай в UI или ViewModel с учётом сложности. Обрабатывай ошибки, повторные отправки и асинхронные состояния.

```ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { baseQuery } from '@/shared/api';
import { API_PREFIX } from '@/shared/config';
import type { Todo, TodoDraft } from '../model/todo.model';

export const useTodoCreateItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: TodoDraft) =>
      baseQuery<Todo>(`${API_PREFIX}/todo/create`, {
        method: 'POST',
        body: data,
      }),
    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: ['todo'],
      });
    },
  });
};

export const useTodoDeleteItemById = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: Todo['id']) =>
      baseQuery<void>(`${API_PREFIX}/todo/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: ['todo'],
      });
    },
  });
};
```

### API types и предметные модели

Храни API-контракты в `*-api.types.ts` и объявляй их через `type` согласно разделу TypeScript. Предметные модели храни в `model`. Переиспользуй подходящие модели и utility types (`Pick`, `Omit`). Добавляй псевдоним ради ясного контракта, а не только ради суффикса `Request` или `Response`. Generic `baseQuery` задаёт тип на этапе компиляции. Проверка недоверенных данных выполняется на границе во время исполнения.

```ts
// todo-api.types.ts
import type { Todo } from '../model/todo.model';

export type TodoGetListItemsRequest = {
  page: number;
  limit: number;
};

export type TodoGetListItemsResponse = {
  items: Todo[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type TodoGetItemsByTitleRequest = {
  title: string;
};

export type TodoGetItemsByTitleResponse = Todo[];
```

Нарушение соглашения об API-контрактах:

```ts
export interface TodoGetListItemsRequest {
  page: number;
  limit: number;
}
```

```ts
// todo.model.ts
export const TodoStatus = {
  active: 'active',
  done: 'done',
} as const;

export type TodoStatus = keyof typeof TodoStatus;

export type Todo = {
  id: number;
  title: string;
  status: TodoStatus;
  createdAt: string;
  updatedAt: string;
};

export type TodoDraft = Pick<Todo, 'title' | 'status'>;
```

### Query keys

Используй согласованную иерархию для чтения и инвалидации. Простые ключи можно объявлять рядом с запросом.

```ts
queryKey: ['todo', 'list', params]
```

Выноси ключи в `*.keys.ts` при переиспользовании, нескольких связанных запросах, сложных ключах или общей схеме инвалидации. Сложный ключ должен иметь один источник. Не создавай универсальные фабрики ключей без необходимости.

### Границы API

- Используй существующий `baseQuery<T>()` из `@/shared/api`. Для собственного backend используй `API_PREFIX` из `@/shared/config`, для внешнего API — его конфигурацию адреса с тем же `baseQuery`.
- UI и ViewModel используют готовые API-хуки. Формирование HTTP-запросов, включая прямые вызовы `axios` или `fetch`, находится за пределами UI и ViewModel.
- Используй существующий HTTP-клиент. Дополнительные repositories, services, adapters и factories требуют обоснованной необходимости. Кеш TanStack Query служит источником серверных данных и не копируется в Zustand.
- Перед реализацией сверяй endpoints, форматы и поля запросов и ответов с контрактом. Не придумывай недостающие поля, токены или auth interceptors.

## UI, безопасность, производительность

- Предпочитай специализированные компоненты и механизмы Ant Design, соответствующие задаче. Для поля пароля с переключением видимости используй `Input.Password`. Перед применением незнакомого компонента сверь API установленной версии.
- Для управления формами используй Ant Design Form. Сохраняй единственный источник состояния формы. Дублирование в Zustand или `useState` требует обоснованного сценария. Значения `0`, `false`, пустая строка и отсутствие поля могут иметь разные значения по контракту.

Ant Design и существующие токены; локальные CSS Modules, без глобального побочного изменения стилей. Семантический HTML, доступное имя, labels, клавиатура и фокус; учитывай адаптивность, длинный текст, ошибки, состояния. Ориентир WCAG 2.2 AA для затронутого UI, не заявляй соответствие без аудита. Избегай тяжёлой работы в render, лишних запросов/подписок; code splitting и виртуализация по необходимости. Не заявляй прирост производительности без измерений.

Недоверенный ввод/URL/HTML проверяй. Не используй eval, небезопасную вставку HTML и пользовательские remote URLs. Не помещай секреты в браузерный bundle/env/logs/fixtures. Учитывай XSS, CSRF для cookie, открытые редиректы, утечки между пользователями. UI-guard не заменяет серверную авторизацию. Схема auth и токенов не меняется без согласования.

## Саморевью и критерии готовности

Прочитай diff в контексте вызывающих модулей. Проверь требования и non-goals, корректность и граничные случаи, направление зависимостей и публичные API, совместимость Federation, читаемость, отсутствие лишних абстракций, побочных изменений и обхода проверок. Проверь ошибки, асинхронность, доступность, безопасность, тесты. Исправляй только подтверждённые или хорошо аргументированные недостатки в согласованной области. Сравни новое решение со старым; меньше строк само по себе не доказательство улучшения.

Перед передачей результата проверь именование, декомпозицию и размещение компонентов, `interface` у props React-компонентов, `type` у API-контрактов и структуру API. Проверь обоснованность React Hooks, единственный источник состояния и соблюдение FSD, MVVM и существующих публичных контрактов. Исправь выявленные недостатки в пределах задачи. При рефакторинге применяй `refactoring` и сохраняй наблюдаемое поведение, если его изменение не было согласовано.

При отдельном review не правь код без запроса. Для каждой находки укажи путь/строки, сценарий, последствие, серьёзность P0/P1/P2/P3 и способ исправления; отделяй дефект от предпочтения или гипотезы. Не выдумывай находки. Не дублируй надёжно покрываемые линтером замечания. Если существенных дефектов нет, сообщи это и ограничения. По умолчанию один агент; независимый субагент — только с разрешения владельца.

Проверки и Definition of Done — [TESTING.md](TESTING.md). Не ослабляй Biome, Steiger, TypeScript и тесты ради зелёного CI.

## Справочники по необходимости

[React effects](https://react.dev/learn/you-might-not-need-an-effect), [TypeScript](https://www.typescriptlang.org/docs/), [React Router](https://reactrouter.com/), [Zustand](https://zustand.docs.pmnd.rs/), [TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview), [Ant Design](https://ant.design/), [Biome](https://biomejs.dev/), [OWASP](https://cheatsheetseries.owasp.org/), [WCAG](https://www.w3.org/TR/WCAG22/). Учитывай фактически установленную версию, не загружай все справочники заранее.
