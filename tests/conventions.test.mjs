import { expect, test } from 'vitest';
import { checkConventions } from '../scripts/check-conventions.mjs';

const root = ['pages/Catalog/index.ts', "export { CatalogPage } from './ui/CatalogPage';"];
const page = [
  'pages/Catalog/ui/CatalogPage.tsx',
  `interface CatalogPageProps { title: string }
export const CatalogPage = ({ title }: CatalogPageProps) => <h1>{title}</h1>;`,
];
const list = ['pages/Catalog/ui/ItemList/ItemList.tsx', 'export const ItemList = () => <ul />;'];
const listIndex = ['pages/Catalog/ui/ItemList/index.ts', "export { ItemList } from './ItemList';"];

const rules = (...files) => checkConventions(new Map(files)).map(diagnostic => diagnostic.rule);

test('разрешает прямой корень страницы, дочерний компонент с экспортом и сторонние типы', () => {
  expect(
    rules(
      root,
      page,
      list,
      listIndex,
      ['app/providers/legacy/provider.tsx', 'export const Provider = () => <div />;'],
      ['pages/Catalog/ui/example.test.tsx', 'const TestView = () => <span />;'],
      [
        'pages/Catalog/api/list-api.types.ts',
        'export type CatalogGetResponse = { total: number };',
      ],
      [
        'shared/ui/Example/Example.tsx',
        'type Size = number; export const Example = () => <div />;',
      ],
      ['shared/ui/Example/index.ts', "export { Example } from './Example';"],
    ),
  ).toEqual([]);
});

test('выявляет слайс с недопустимым именем и без публичного API', () => {
  expect(rules(['pages/catalog/model/state.ts', 'export const limit = 10;'])).toEqual([
    'slice-case',
    'slice-public-api',
  ]);
});

test('выявляет локальный type, использованный как props компонента', () => {
  const alias = page[1].replace('interface CatalogPageProps {', 'type CatalogPageProps = {');
  expect(rules(root, [page[0], alias])).toEqual(['props-interface']);
});

test('выявляет дочерний компонент рядом с корнем страницы и каталог в lowercase', () => {
  expect(rules(root, page, ['pages/Catalog/ui/ItemList.tsx', list[1]])).toEqual([
    'component-directory',
  ]);
  expect(rules(root, page, ['pages/Catalog/ui/itemList/ItemList.tsx', list[1]])).toEqual([
    'component-case',
    'component-directory',
  ]);
});

test('требует явный реэкспорт дочернего компонента', () => {
  expect(rules(root, page, list, [listIndex[0], "export * from './ItemList';"])).toEqual([
    'component-public-api',
  ]);
});
