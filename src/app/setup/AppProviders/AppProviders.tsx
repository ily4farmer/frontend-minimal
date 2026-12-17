import type { ReactNode } from 'react';
import { AntdProvider } from '../AntdProvider';
import { QueryClientProvider } from '../QueryClientProvider';

interface AppProvidersProps {
  children: ReactNode;
}

export const AppProviders = ({ children }: AppProvidersProps) => {
  return (
    <QueryClientProvider>
      <AntdProvider>{children}</AntdProvider>
    </QueryClientProvider>
  );
};
