import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { ManagedUser, UserInputPayload } from "@/types";

export const userService = {
  // 1. Ambil Semua Pengguna
  async getUsers(): Promise<ManagedUser[]> {
    const response =
      await apiClient.get<ApiResponse<ManagedUser[]>>("/users");
    return response.data.data;
  },

  // 2. Ambil Pengguna berdasarkan ID
  async getUserById(id: string): Promise<ManagedUser | undefined> {
    const response = await apiClient.get<ApiResponse<ManagedUser>>(
      `/users/${id}`,
    );
    return response.data.data;
  },

  // 3. Tambah Pengguna Baru
  async createUser(payload: UserInputPayload): Promise<ManagedUser> {
    const response = await apiClient.post<ApiResponse<ManagedUser>>(
      "/users",
      payload,
    );
    return response.data.data;
  },

  // 4. Update Data Pengguna
  async updateUser(
    id: string,
    payload: Partial<ManagedUser>,
  ): Promise<ManagedUser> {
    const response = await apiClient.put<ApiResponse<ManagedUser>>(
      `/users/${id}`,
      payload,
    );
    return response.data.data;
  },

  // 5. Hapus Pengguna
  async deleteUser(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<void>>(`/users/${id}`);
  },

  // 6. Ubah Status Aktif / Nonaktif
  async toggleUserStatus(id: string): Promise<ManagedUser> {
    const response = await apiClient.patch<ApiResponse<ManagedUser>>(
      `/users/${id}/status`,
    );
    return response.data.data;
  },
};
