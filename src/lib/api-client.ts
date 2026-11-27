import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from "axios";
import type {
  ApiFieldError,
  ApiErrorResponse,
  ApiResponse,
} from "@/types/api";
import { useAuthStore, type User } from "@/stores/auth-store";

// Class kustom error penyeragam error API di seluruh frontend
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors?: ApiFieldError[],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api/v1",
  timeout: 10000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

interface RefreshResponseData {
  user: User;
  token: string;
  expiresIn?: string;
}

// Single-flight promise agar panggilan /auth/refresh paralel (401 bersamaan atau StrictMode)
// tidak men-trigger rotasi ganda pada backend refresh token.
let refreshPromise: Promise<RefreshResponseData> | null = null;

export const refreshSessionToken = async (): Promise<RefreshResponseData> => {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response =
        await apiClient.post<ApiResponse<RefreshResponseData>>(
          "/auth/refresh",
        );
      const session = response.data.data;
      useAuthStore.getState().setAuth(session.user, session.token);
      return session;
    } catch (err) {
      useAuthStore.getState().logout();
      throw err;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

// Request Interceptor: Otomatis sisipkan access token dari memori di header Authorization
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor: Tangani error & refresh token otomatis saat 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const status = error.response?.status ?? 0;
    const data = error.response?.data;
    const message =
      data?.message || error.message || "Terjadi kesalahan sistem";
    const errors = data?.errors;

    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;
    const requestUrl = originalRequest?.url || "";
    const isAuthEndpoint =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/refresh") ||
      requestUrl.includes("/auth/logout");

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true;
      try {
        const session = await refreshSessionToken();
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${session.token}`;
        }
        return await apiClient(originalRequest);
      } catch {
        useAuthStore.getState().logout();
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
        return Promise.reject(new ApiError(status, message, errors));
      }
    }

    return Promise.reject(new ApiError(status, message, errors));
  },
);
