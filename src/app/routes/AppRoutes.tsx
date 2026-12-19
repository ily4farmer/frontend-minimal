import type { BrowserHistory } from 'history';
import { Route, Routes } from 'react-router';
import { MainPage } from '@/pages/Main';
import { NotFoundPage } from '@/pages/NotFound';
import { RouteUrl } from '@/shared/routes';
import { CustomRouter } from './CustomRouter';

interface AppRoutesProps {
  baseURL: string;
  history: BrowserHistory;
}

export const AppRoutes = ({ baseURL, history }: AppRoutesProps) => (
  <CustomRouter basename={baseURL} history={history}>
    <Routes>
      <Route index element={<MainPage />} />
      <Route path={RouteUrl.notFound} element={<NotFoundPage />} />
    </Routes>
  </CustomRouter>
);
