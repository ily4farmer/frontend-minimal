import { type ReactNode, Suspense, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useFederatedComponent } from './FederatedComponent.hooks';
import { getErrorMessage } from './FederatedComponent.utils';

export interface FederatedComponentProps {
  remoteUrl: string;
  scope: string;
  module: string;
  props?: Record<string, unknown>;
  loadingComponent?: ReactNode;
  errorComponent?: (message: string) => ReactNode;
}

export const FederatedComponent = ({
  remoteUrl,
  scope,
  module,
  props = {},
  loadingComponent = <p role="status">Загрузка раздела…</p>,
  errorComponent,
}: FederatedComponentProps) => {
  const [attempt, setAttempt] = useState(0);
  const result = useFederatedComponent(remoteUrl, scope, module, attempt);
  const renderError = (message: string) =>
    errorComponent ? (
      errorComponent(message)
    ) : (
      <div role="alert">
        <p>{message}</p>
        <button type="button" onClick={() => setAttempt(value => value + 1)}>
          Попробовать снова
        </button>
      </div>
    );

  if (result.status === 'loading') return loadingComponent;
  if (result.status === 'error') return renderError(result.message);

  const Component = result.value;
  return (
    <ErrorBoundary
      key={JSON.stringify([remoteUrl, scope, module, attempt])}
      fallbackRender={({ error }) => renderError(getErrorMessage(error))}
    >
      <Suspense fallback={loadingComponent}>
        <Component {...props} />
      </Suspense>
    </ErrorBoundary>
  );
};
