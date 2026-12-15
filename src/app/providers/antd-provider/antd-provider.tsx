import { App as AntdApp, ConfigProvider } from 'antd';
import type { ReactNode } from 'react';
import { theme } from './theme';

export const AntdProvider = ({ children }: { children: ReactNode }) => (
  <ConfigProvider theme={theme}>
    <AntdApp style={{ display: 'block', minWidth: '100%', minHeight: '100vh' }}>{children}</AntdApp>
  </ConfigProvider>
);
