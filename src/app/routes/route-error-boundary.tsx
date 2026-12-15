import { Result } from 'antd';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { NotFoundPage } from '@/pages/NotFound';
import { RouteUrl } from '@/shared/routes';

export const RouteErrorBoundary = () => {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundPage />;
  }

  return (
    <Result
      status="error"
      title="Произошла ошибка"
      subTitle="Не удалось отобразить страницу"
      extra={<Link to={RouteUrl.main}>Вернуться на главную</Link>}
    />
  );
};
