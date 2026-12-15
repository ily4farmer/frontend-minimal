import { QueryClient, QueryClientProvider as TanstackProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

export const QueryClientProvider = ({ children }: { children: React.ReactNode }) => {
  return <TanstackProvider client={queryClient}>{children}</TanstackProvider>;
};
