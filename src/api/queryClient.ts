import { QueryClient } from '@tanstack/react-query';

// One shared client for the whole app.
// TODO: wrap the app in <QueryClientProvider client={queryClient}> in src/app/_layout.tsx
export const queryClient = new QueryClient();
