import type { RouteObject } from 'react-router';
import { MainPage } from '@/pages/Main';
import { NotFoundPage } from '@/pages/NotFound';
import { RegisterPage } from '@/pages/Register';
import { RouteUrl } from '@/shared/routes';

export const appRoutes: RouteObject[] = [
  { index: true, Component: MainPage },
  { path: RouteUrl.register, Component: RegisterPage },
  { path: RouteUrl.notFound, Component: NotFoundPage },
];
