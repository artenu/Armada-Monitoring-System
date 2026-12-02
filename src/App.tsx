import { useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import "./App.css";
import { queryClient } from "@/lib/query-client";
import { AppRouter } from "@/app/router";
import { authService } from "@/features/auth/service/auth-service";
import { ToastContainer, ConfirmDialog } from "@/components/ui";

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
