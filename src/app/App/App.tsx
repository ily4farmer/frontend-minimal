import '@fontsource-variable/inter/wght.css';
import type { BrowserHistory } from 'history';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { AppHistoryService } from '@/shared/lib/services/appHistory';
import { ErrorFallback } from '@/shared/ui';
import { AppProviders } from '../providers/providers';
import { AppRoutes } from '../routes/AppRoutes';

type AppProps = {
  baseURL?: string;
  history?: BrowserHistory;
  onSuccess?: () => void;
};

export const App = ({ baseURL = '/', history = AppHistoryService.getHistory() }: AppProps) => (
  // <div>
  <ErrorBoundary FallbackComponent={ErrorFallback}>
    <AppProviders>
      <Suspense fallback={<p role="status">Загрузка страницы…</p>}>
        <AppRoutes baseURL={baseURL} history={history} />
      </Suspense>
    </AppProviders>
  </ErrorBoundary>
  // </div>
);
