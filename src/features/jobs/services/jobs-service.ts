import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { OrderItem } from "@/types";

export const jobsService = {
  // 1. Ambil Semua Sales Order
  async getSalesOrders(): Promise<OrderItem[]> {
    const response = await apiClient.get<ApiResponse<OrderItem[]>>("/orders");
    return response.data.data;
  },

  // 2. Ambil Order berdasarkan ID
  async getOrderById(id: string): Promise<OrderItem | undefined> {
    const response = await apiClient.get<ApiResponse<OrderItem>>(
      `/orders/${id}`,
    );
    return response.data.data;
  },

  // 3. Buat Sales Order Baru
  async createSalesOrder(order: OrderItem): Promise<OrderItem> {
    const response = await apiClient.post<ApiResponse<OrderItem>>(
      "/orders",
      order,
    );
    return response.data.data;
  },

  // 4. Update Sales Order
  async updateSalesOrder(
    id: string,
    updated: Partial<OrderItem>,
  ): Promise<OrderItem> {
    const response = await apiClient.put<ApiResponse<OrderItem>>(
      `/orders/${id}`,
      updated,
    );
    return response.data.data;
  },

  // 5. Hapus Sales Order (Draft)
  async deleteSalesOrder(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<void>>(`/orders/${id}`);
  },

  // 6. Teruskan Order ke Tim Operasional Lapangan
  async sendToOperational(id: string): Promise<OrderItem> {
    const response = await apiClient.post<ApiResponse<OrderItem>>(
      `/orders/${id}/send-to-ops`,
    );
    return response.data.data;
  },

  // 7. Kirim balik order yang sudah direvisi Sales ke Finance
  async resubmitRevision(id: string): Promise<OrderItem> {
    const response = await apiClient.post<ApiResponse<OrderItem>>(
      `/orders/${id}/resubmit`,
    );
    return response.data.data;
  },
};
