# Пример локальной формы

```text
src/pages/Catalog/
  index.ts
  ui/
    CatalogPage.tsx
    ItemForm/
      ItemForm.tsx
      index.ts
```

`ui/ItemForm/ItemForm.tsx` владеет полями и валидацией формы:

```tsx
import { Button, Form, Input } from 'antd';

type ItemFormValues = { title: string };

interface ItemFormProps {
  pending: boolean;
  onSubmit: (values: ItemFormValues) => void;
}

export const ItemForm = ({ pending, onSubmit }: ItemFormProps) => (
  <Form<ItemFormValues> layout="vertical" disabled={pending} onFinish={onSubmit}>
    <Form.Item<ItemFormValues>
      name="title"
      label="Название"
      rules={[{ required: true, whitespace: true, message: 'Введите название' }]}
    >
      <Input />
    </Form.Item>
    <Button type="primary" htmlType="submit" loading={pending}>Сохранить</Button>
  </Form>
);
```

`ui/ItemForm/index.ts` содержит `export { ItemForm } from './ItemForm';`.
Пример композиции в `ui/CatalogPage.tsx` использует мутацию из [примера API](../../create-api/references/api.md):

```tsx
import { Alert } from 'antd';
import { useCatalogCreateItem } from '../api/catalog.mutation';
import { ItemForm } from './ItemForm';

export const CatalogPage = () => {
  const createItem = useCatalogCreateItem();

  return (
    <main>
      <h1>Каталог</h1>
      {createItem.isError && <Alert type="error" title="Не удалось сохранить позицию" />}
      <ItemForm
        pending={createItem.isPending}
        onSubmit={values => {
          if (!createItem.isPending) createItem.mutate(values);
        }}
      />
    </main>
  );
};
```

Слайс экспортирует страницу через `export { CatalogPage } from './ui/CatalogPage';`.
В реальной задаче уточни реакцию на успешное сохранение и требования к повторной отправке.
