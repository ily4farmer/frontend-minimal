type ShareScope = Record<string, Record<string, unknown>>;

type RemoteContainer = {
  init: (shareScope: ShareScope) => void | Promise<void>;
  get: (module: string) => Promise<() => unknown>;
};

type ContainerRegistration = {
  url: string;
  ready: Promise<RemoteContainer>;
};

type FederationCache = {
  containers: Map<string, ContainerRegistration>;
  initialized: WeakMap<RemoteContainer, { shareScope: ShareScope; ready: Promise<void> }>;
  modules: Map<string, Promise<unknown>>;
};

declare const __webpack_init_sharing__: (scope: string) => void | Promise<void>;
declare const __webpack_share_scopes__: Record<string, ShareScope | undefined>;

declare global {
  interface Window {
    __avitoFederationCache__?: FederationCache;
  }
}

// A document-wide cache coordinates the independent copies of this loader.
const getCache = () => {
  window.__avitoFederationCache__ ??= {
    containers: new Map(),
    initialized: new WeakMap(),
    modules: new Map(),
  };
  return window.__avitoFederationCache__;
};

export const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const resolveRemoteUrl = (remoteUrl: string) => {
  const value = remoteUrl.trim();
  try {
    const relative = value.startsWith('/') && !value.startsWith('//');
    const url = relative ? new URL(value, window.location.origin) : new URL(value);
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password ||
      (relative && url.origin !== window.location.origin)
    ) {
      throw new Error('Invalid URL');
    }
    url.hash = '';
    return url.href;
  } catch {
    throw new Error('Укажите корректный HTTP(S)-адрес remoteEntry.js в конфигурации.');
  }
};

const isContainer = (value: unknown): value is RemoteContainer =>
  typeof value === 'object' &&
  value !== null &&
  'init' in value &&
  typeof value.init === 'function' &&
  'get' in value &&
  typeof value.get === 'function';

const readContainer = (scope: string): unknown =>
  Object.getOwnPropertyDescriptor(window, scope)?.value;

export const loadDynamicScript = async (remoteUrl: string, scope: string) => {
  const url = resolveRemoteUrl(remoteUrl);
  const { containers } = getCache();
  const existing = containers.get(scope);
  if (existing) {
    if (existing.url !== url) {
      throw new Error(`Контейнер «${scope}» уже привязан к ${existing.url}.`);
    }
    return { url, container: await existing.ready };
  }

  // One trusted entry URL publishes one container. Never guess its ownership.
  for (const [name, registration] of containers) {
    if (registration.url === url) {
      throw new Error(
        `Адрес ${url} уже связан с контейнером «${name}». Перезагрузите страницу после исправления scope.`,
      );
    }
  }
  if (scope in window) {
    throw new Error(`Имя контейнера «${scope}» уже занято в window.`);
  }

  const script = document.createElement('script');
  script.src = url;
  script.async = true;
  const ready = new Promise<RemoteContainer>((resolve, reject) => {
    script.onload = () => {
      const container = readContainer(scope);
      if (isContainer(container)) {
        resolve(container);
      } else {
        // The script ran. Keep the reservation: retrying may overwrite another global.
        reject(
          new Error(
            `Скрипт ${url} не предоставил контейнер «${scope}». Проверьте scope и перезагрузите страницу.`,
          ),
        );
      }
    };
    const fail = () => {
      if (!(scope in window)) containers.delete(scope);
      script.remove();
      reject(new Error(`Не удалось загрузить скрипт ${url}.`));
    };
    script.onerror = fail;
    queueMicrotask(() => {
      try {
        document.head.append(script);
      } catch {
        fail();
      }
    });
  }).finally(() => {
    script.onload = null;
    script.onerror = null;
  });
  containers.set(scope, { url, ready });
  return { url, container: await ready };
};

const initializeContainer = async (container: RemoteContainer, scope: string) => {
  await __webpack_init_sharing__('default');
  const shareScope = __webpack_share_scopes__.default;
  if (!shareScope) throw new Error('Сборка не предоставила общую область зависимостей default.');

  const { initialized } = getCache();
  const existing = initialized.get(container);
  if (existing) {
    if (existing.shareScope !== shareScope) {
      throw new Error(`Контейнер «${scope}» связан с другой областью общих зависимостей.`);
    }
    return existing.ready;
  }
  const ready = Promise.resolve()
    .then(() => container.init(shareScope))
    .catch((error: unknown) => {
      initialized.delete(container);
      throw new Error(`Ошибка инициализации контейнера «${scope}». ${getErrorMessage(error)}`);
    });
  initialized.set(container, { shareScope, ready });
  return ready;
};

// No React imports or assumptions about the exports of the remote module.
export const getModuleFromScope = async (
  remote: Awaited<ReturnType<typeof loadDynamicScript>>,
  scope: string,
  module: string,
): Promise<unknown> => {
  const { url, container } = remote;
  await initializeContainer(container, scope);
  const { modules } = getCache();
  const key = JSON.stringify([url, scope, module]);
  const cached = modules.get(key);
  if (cached) return cached;

  const ready = Promise.resolve()
    .then(async () => {
      const factory = await container.get(module);
      if (typeof factory !== 'function') throw new Error('Некорректная фабрика модуля.');
      return factory();
    })
    .catch((error: unknown) => {
      modules.delete(key);
      throw new Error(`Не удалось загрузить ${scope}/${module}. ${getErrorMessage(error)}`);
    });
  modules.set(key, ready);
  return ready;
};
