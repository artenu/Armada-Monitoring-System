import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./App.css";
import { AppRouter } from "@/app/router";
import { authService } from "@/features/auth/service/auth-service";
import { ToastContainer, ConfirmDialog } from "@/components/ui";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 menit
      retry: 1,
    },
  },
});

export function App() {
  useEffect(() => {
    void authService.initAuth();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AppRouter />
      <ToastContainer />
      <ConfirmDialog />
    </QueryClientProvider>
  );
}

export default App;
