import { apiClient, refreshSessionToken } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import { useAuthStore, type User } from "@/types/stores/auth-store";
import { useOrderStore } from "@/types/stores/order-store";
import { useUserStore } from "@/types/stores/user-store";
import type { LoginFormData } from "../schema/login-schema";
import { clearMasterMemoryCache } from "@/data/master-storage";
import { clearPricingMemoryCache } from "@/data/pricing-data";
import { queryClient } from "@/lib/query-client";
import { masterService } from "@/features/master/services/master-service";

export interface LoginResponseData {
  user: User;
  token: string;
}

// Guard singleton agar React StrictMode tidak memanggil POST /auth/refresh dua kali saat aplikasi dimuat
let initAuthPromise: Promise<void> | null = null;

export const authService = {
  async login(payload: LoginFormData): Promise<LoginResponseData> {
    const response = await apiClient.post<ApiResponse<LoginResponseData>>(
      "/auth/login",
      payload,
    );
    return response.data.data;
  },

  async refresh(): Promise<LoginResponseData> {
    return refreshSessionToken();
  },

  /** Dipanggil sekali saat aplikasi dimuat untuk memulihkan sesi dari cookie httpOnly */
  initAuth(): Promise<void> {
    if (initAuthPromise) {
      return initAuthPromise;
    }

    initAuthPromise = (async () => {
      try {
        await refreshSessionToken();
        // Isi cache dropdown & tarif dari GET /master setelah sesi berhasil dipulihkan
        await masterService.preloadAllMasterData();
      } catch {
        // Belum login / cookie refresh tidak ada atau kedaluwarsa: biarkan user diarahkan ke /login
      } finally {
        useAuthStore.getState().setAuthInitialized(true);
      }
    })();

    return initAuthPromise;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post("/auth/logout");
    } catch {
      // Tetap bersihkan sesi lokal walau request logout gagal
    }
    clearMasterMemoryCache();
    clearPricingMemoryCache();
    queryClient.clear();
    useOrderStore.getState().resetOrders();
    useUserStore.getState().resetUsers();
    useAuthStore.getState().logout();
  },
};
