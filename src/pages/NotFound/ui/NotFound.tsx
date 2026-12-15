import { Result } from 'antd';
import { Link } from 'react-router';
import { RouteUrl } from '@/shared/routes';

export const NotFoundPage = () => {
  return (
    <Result
      status="404"
      title="404"
      subTitle="Страница не найдена"
      extra={<Link to={RouteUrl.main}>Вернуться на главную</Link>}
    />
  );
};
