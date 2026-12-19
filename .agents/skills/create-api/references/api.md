# Пример запросов каталога

Адреса, HTTP-методы и поля ниже иллюстрируют структуру. Для рабочей задачи
сверь их с контрактом backend. URL с `/api` учитывают прокси приложения.

`catalog-api.types.ts`

```ts
export type CatalogGetListRequest = { page: number; limit: number };
export type CatalogItem = { id: string; title: string };
export type CatalogGetListResponse = { items: CatalogItem[]; total: number };
export type CatalogCreateRequest = { title: string };
export type CatalogCreateResponse = CatalogItem;
```

`catalog.keys.ts`

```ts
import type { CatalogGetListRequest } from './catalog-api.types';

const lists = ['catalog', 'list'] as const;

export const catalogKeys = {
  lists,
  list: (params: CatalogGetListRequest) => [...lists, params] as const,
};
```

`catalog.query.ts`

```ts
import { useQuery } from '@tanstack/react-query';
import { baseQuery } from '@/shared/api';
import type { CatalogGetListRequest, CatalogGetListResponse } from './catalog-api.types';
import { catalogKeys } from './catalog.keys';

export const useCatalogGetList = (params: CatalogGetListRequest) => {
  const search = new URLSearchParams({ page: String(params.page), limit: String(params.limit) });

  return useQuery({
    queryKey: catalogKeys.list(params),
    queryFn: () => baseQuery<CatalogGetListResponse>(`/api/catalog/items?${search}`),
  });
};
```

`catalog.mutation.ts`

```ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { baseQuery } from '@/shared/api';
import type { CatalogCreateRequest, CatalogCreateResponse } from './catalog-api.types';
import { catalogKeys } from './catalog.keys';

export const useCatalogCreateItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CatalogCreateRequest) =>
      baseQuery<CatalogCreateResponse>('/api/catalog/items', { method: 'POST', body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: catalogKeys.lists }),
  });
};
```

Префикс ключа инвалидирует списки каталога независимо от страницы. Хуки
передают ошибку HTTP вызывающему коду для отображения. Добавь контекст
пользователя или организации в ключи, если от него зависит ответ.
