import { QueryClient, QueryClientProvider as TanstackProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

const queryClient = new QueryClient();

interface QueryClientProviderProps {
  children: ReactNode;
}

export const QueryClientProvider = ({ children }: QueryClientProviderProps) => {
  return <TanstackProvider client={queryClient}>{children}</TanstackProvider>;
};
