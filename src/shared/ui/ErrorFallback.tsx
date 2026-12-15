import { Button, Result } from 'antd';
import type { FallbackProps } from 'react-error-boundary';

export const ErrorFallback = ({ resetErrorBoundary }: FallbackProps) => {
  return (
    <Result
      status="error"
      title="Произошла ошибка"
      subTitle="Не удалось отобразить компонент"
      extra={<Button onClick={resetErrorBoundary}>Попробовать снова</Button>}
    />
  );
};
