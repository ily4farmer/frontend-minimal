import type { RouteObject } from 'react-router';
import { MainPage } from '@/pages/Main';
import { NotFoundPage } from '@/pages/NotFound';
import { RouteUrl } from '@/shared/routes';

export const appRoutes: RouteObject[] = [
  { index: true, Component: MainPage },
  { path: RouteUrl.notFound, Component: NotFoundPage },
];
