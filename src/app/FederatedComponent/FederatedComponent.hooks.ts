import { type ComponentType, useEffect, useState } from 'react';
import { getErrorMessage, getModuleFromScope, loadDynamicScript } from './FederatedComponent.utils';

type Result<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; value: T };

type RequestResult<T> = { key: string; result: Result<T> };
type Remote = Awaited<ReturnType<typeof loadDynamicScript>>;
type RemoteComponent = ComponentType<Record<string, unknown>>;

export const useDynamicScript = (
  remoteUrl: string,
  scope: string,
  attempt: number,
): Result<Remote> => {
  const key = JSON.stringify([remoteUrl, scope, attempt]);
  const [state, setState] = useState<RequestResult<Remote>>();

  useEffect(() => {
    let active = true;
    const complete = (result: Result<Remote>) => {
      if (active) setState({ key, result });
    };

    loadDynamicScript(remoteUrl, scope).then(
      value => complete({ status: 'ready', value }),
      error => complete({ status: 'error', message: getErrorMessage(error) }),
    );

    return () => {
      active = false;
    };
  }, [key, remoteUrl, scope]);

  return state?.key === key ? state.result : { status: 'loading' };
};

// The loader returns a JS module; only this React adapter knows about default export.
const isComponentModule = (value: unknown): value is { default: RemoteComponent } =>
  typeof value === 'object' &&
  value !== null &&
  'default' in value &&
  typeof value.default === 'function';

export const useFederatedComponent = (
  remoteUrl: string,
  scope: string,
  module: string,
  attempt: number,
): Result<RemoteComponent> => {
  const script = useDynamicScript(remoteUrl, scope, attempt);
  const remote = script.status === 'ready' ? script.value : undefined;
  const key = JSON.stringify([remoteUrl, scope, module, attempt]);
  const [state, setState] = useState<RequestResult<RemoteComponent>>();

  useEffect(() => {
    if (!remote) return;
    let active = true;
    const complete = (result: Result<RemoteComponent>) => {
      if (active) setState({ key, result });
    };

    getModuleFromScope(remote, scope, module).then(
      value => {
        if (isComponentModule(value)) complete({ status: 'ready', value: value.default });
        else {
          complete({
            status: 'error',
            message: 'Модуль должен экспортировать React-компонент по умолчанию.',
          });
        }
      },
      error => complete({ status: 'error', message: getErrorMessage(error) }),
    );

    return () => {
      active = false;
    };
  }, [key, module, remote, scope]);

  if (script.status !== 'ready') return script;
  return state?.key === key ? state.result : { status: 'loading' };
};
