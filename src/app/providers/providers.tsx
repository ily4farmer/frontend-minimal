import type { ReactNode } from 'react';
import { AntdProvider } from './antd-provider';
import { QueryClientProvider } from './query-client-provider';

export const AppProviders = ({ children }: { children: ReactNode }) => {
  return (
    <QueryClientProvider>
      <AntdProvider>{children}</AntdProvider>
    </QueryClientProvider>
  );
};
