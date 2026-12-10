import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import { compressImage } from "@/lib/image-compress";

/**
 * Unggah berkas ke endpoint `POST /files` dan kembalikan URL permanen dari backend.
 */
export const uploadFile = async (file: File): Promise<string> => {
  const form = new FormData();
  form.append("file", await compressImage(file));
  const response = await apiClient.post<ApiResponse<{ url: string }>>(
    "/files",
    form,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return response.data.data.url;
};

/**
 * Helper: unggah berkas baru bila ada, jika tidak pertahankan berkas lama.
 */
export const uploadOrKeep = async (
  file: File | null | undefined,
  existingName?: string,
  existingUrl?: string,
): Promise<{ name?: string; url?: string }> => {
  if (!file) {
    return { name: existingName, url: existingUrl };
  }
  return { name: file.name, url: await uploadFile(file) };
};

const API_ORIGIN = new URL(
  import.meta.env.VITE_API_URL || "/",
  window.location.origin,
).origin;

export const useFileUrl = (url?: string | null): string =>
  url?.startsWith("/uploads/") ? `${API_ORIGIN}${url}` : url || "";
