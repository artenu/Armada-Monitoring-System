import { create } from "zustand";
import type { User } from "@/types";
export type { User };

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAuthInitialized: boolean;
  setAuth: (user: User, token: string) => void;
  setAuthInitialized: (initialized: boolean) => void;
  logout: () => void;
}

/**
 * Access token & user disimpan hanya di memori (Zustand), bukan localStorage.
 * Saat reload, sesi dipulihkan lewat POST /auth/refresh (cookie httpOnly).
 */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isAuthInitialized: false,
  setAuth: (user, token) => {
    set({
      user,
      token,
      isAuthenticated: true,
      isAuthInitialized: true,
    });
  },
  setAuthInitialized: (initialized) => {
    set({ isAuthInitialized: initialized });
  },
  logout: () => {
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isAuthInitialized: true,
    });
  },
}));
