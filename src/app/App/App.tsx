import '@fontsource-variable/inter/wght.css';
import type { BrowserHistory } from 'history';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { ErrorFallback } from '@/shared/ui';
import { AppRoutes } from '../routes/AppRoutes';
import { getStandaloneHistory } from '../routes/standalone-history';
import { AppProviders } from '../setup/AppProviders';

interface AppProps {
  baseURL?: string;
  history?: BrowserHistory;
}

export const App = ({ baseURL = '/', history = getStandaloneHistory() }: AppProps) => (
  <ErrorBoundary FallbackComponent={ErrorFallback}>
    <AppProviders>
      <Suspense fallback={<p role="status">Загрузка страницы…</p>}>
        <AppRoutes baseURL={baseURL} history={history} />
      </Suspense>
    </AppProviders>
  </ErrorBoundary>
);
