import type { BrowserHistory } from 'history';
import { Route, Routes } from 'react-router';
import { MainPage } from '@/pages/Main';
import { NotFoundPage } from '@/pages/NotFound';
import { RegisterPage } from '@/pages/Register';
import { RouteUrl } from '@/shared/routes';
import { CustomRouter } from './CustomRouter';

type AppRoutesProps = { baseURL: string; history: BrowserHistory };

export const AppRoutes = ({ baseURL, history }: AppRoutesProps) => (
  <CustomRouter basename={baseURL} history={history}>
    <Routes>
      <Route index element={<MainPage />} />
      <Route path={RouteUrl.register} element={<RegisterPage />} />
      <Route path={RouteUrl.notFound} element={<NotFoundPage />} />
    </Routes>
  </CustomRouter>
);
