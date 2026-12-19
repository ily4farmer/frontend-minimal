import { readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from '@babel/parser';

const slicedLayers = new Set(['pages', 'widgets', 'features', 'entities']);
const pascalCase = /^[A-Z][A-Za-z0-9]*$/;

const parseModule = (source, path) =>
  parse(source, {
    sourceType: 'module',
    plugins: extname(path) === '.tsx' ? ['typescript', 'jsx'] : ['typescript'],
  }).program.body;

const declarations = statements =>
  statements.flatMap(statement => {
    const declaration = statement.declaration ?? statement;
    return declaration.type === 'VariableDeclaration' ? declaration.declarations : [declaration];
  });

const containsJsx = node => {
  if (!node || typeof node !== 'object') return false;
  if (node.type === 'JSXElement' || node.type === 'JSXFragment') return true;
  return Object.values(node).some(containsJsx);
};

const findComponents = entries =>
  entries.flatMap(entry => {
    const name = entry.id?.name;
    if (!name || !/^[A-Z]/.test(name)) return [];

    const expression = entry.init ?? entry;
    const wrapped = expression.type === 'CallExpression' ? expression.arguments[0] : undefined;
    const component = wrapped ?? expression;
    if (!containsJsx(component.body)) return [];

    const props = component.params?.[0];
    const annotation = (props?.left ?? props)?.typeAnnotation?.typeAnnotation;
    return [{ name, annotation, line: entry.loc.start.line }];
  });

const namedExports = (statements, source) =>
  statements
    .filter(
      statement =>
        statement.type === 'ExportNamedDeclaration' && statement.source?.value === source,
    )
    .flatMap(statement => statement.specifiers.map(specifier => specifier.exported.name));

const isTest = path =>
  /(?:^|\/)(?:__tests__|__mocks__|__fixtures__|__generated__)\//.test(path) ||
  /\.(?:test|spec|stories|generated)\.[cm]?tsx?$/.test(path);

export const checkConventions = sources => {
  const diagnostics = [];
  const report = (path, rule, message, line = 1) => diagnostics.push({ path, rule, message, line });
  const modules = new Map(
    Array.from(sources)
      .filter(([path]) => !isTest(path))
      .map(([path, source]) => [path, parseModule(source, path)]),
  );
  const slices = new Set();
  const pageRoots = new Set();

  for (const [path, statements] of modules) {
    const [layer, slice, segment, ...uiPath] = path.split('/');
    const sliced = slicedLayers.has(layer) && segment !== undefined;
    if (sliced) slices.add(`${layer}/${slice}`);
    if (extname(path) !== '.tsx') continue;

    const entries = declarations(statements);
    const aliases = new Set(
      entries.filter(entry => entry.type === 'TSTypeAliasDeclaration').map(entry => entry.id.name),
    );
    for (const { name, annotation, line } of findComponents(entries)) {
      if (annotation?.type === 'TSTypeReference' && aliases.has(annotation.typeName.name)) {
        report(path, 'props-interface', `Объявите props компонента ${name} через interface.`, line);
      }

      const componentPath =
        sliced && segment === 'ui'
          ? uiPath
          : layer === 'shared' && slice === 'ui'
            ? path.split('/').slice(2)
            : undefined;
      if (!componentPath?.length) continue;

      const file = componentPath.at(-1);
      const fileName = file.slice(0, -4);
      const dirs = componentPath.slice(0, -1);
      if (![name, fileName, ...dirs].every(value => pascalCase.test(value))) {
        report(
          path,
          'component-case',
          'Используйте PascalCase для компонента, файла и UI-директорий.',
          line,
        );
      }

      const slicePath = `${layer}/${slice}`;
      const exports = namedExports(modules.get(`${slicePath}/index.ts`) ?? [], `./ui/${fileName}`);
      if (
        layer === 'pages' &&
        dirs.length === 0 &&
        exports.includes(name) &&
        !pageRoots.has(slicePath)
      ) {
        pageRoots.add(slicePath);
        continue;
      }

      if (dirs.at(-1) !== name || fileName !== name) {
        report(path, 'component-directory', `Разместите ${name} в ${name}/${name}.tsx.`, line);
        continue;
      }

      const index = `${path.slice(0, path.lastIndexOf('/'))}/index.ts`;
      if (!namedExports(modules.get(index) ?? [], `./${name}`).includes(name)) {
        report(index, 'component-public-api', `Добавьте явный реэкспорт ${name} из './${name}'.`);
      }
    }
  }

  for (const path of slices) {
    const slice = path.split('/').at(-1);
    if (!pascalCase.test(slice)) {
      report(path, 'slice-case', 'Используйте PascalCase для директории слайса.');
    }
    if (!modules.has(`${path}/index.ts`)) {
      report(path, 'slice-public-api', 'Добавьте публичный index.ts слайса.');
    }
  }

  return diagnostics;
};

const entry = process.argv[1];
if (entry && resolve(entry) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('../src/', import.meta.url));
  const sources = new Map();
  for (const file of readdirSync(root, { recursive: true, withFileTypes: true })) {
    const absolute = join(file.parentPath, file.name);
    const path = relative(root, absolute).split(sep).join('/');
    if (!file.isFile() || !/\.tsx?$/.test(path) || path.endsWith('.d.ts') || isTest(path)) continue;
    sources.set(path, readFileSync(absolute, 'utf8'));
  }

  const diagnostics = checkConventions(sources);
  for (const { path, rule, message, line } of diagnostics) {
    console.error(`src/${path}:${line} [${rule}] ${message}`);
  }
  if (diagnostics.length) process.exitCode = 1;
  else console.log('Соглашения проекта соблюдены.');
}
