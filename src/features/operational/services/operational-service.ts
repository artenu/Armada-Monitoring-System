import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { OrderItem } from "@/types";
import type { OperationalUpdatePayload } from "@/types/Operational/operationalTypes";

export interface CompleteOperationPayload {
  completeDate: string;
  finalDsr: number;
  isBongkar?: boolean;
}

export const operationalService = {
  // 1. Ambil Order yang masuk ke pipeline Operasional
  async getOperationalOrders(): Promise<OrderItem[]> {
    const response = await apiClient.get<ApiResponse<OrderItem[]>>(
      "/operational/orders",
    );
    return response.data.data;
  },

  // 2. Simpan Perizinan RKBM, Posisi Harian, & Checklist Dokumen Ops
  async updateOperational(
    orderId: string,
    payload: OperationalUpdatePayload,
  ): Promise<OrderItem> {
    const response = await apiClient.put<ApiResponse<OrderItem>>(
      `/operational/orders/${orderId}`,
      payload,
    );
    return response.data.data;
  },

  // 3. Konfirmasi Selesai Muat / Bongkar & Realisasi DSR (Lanjut ke Finance)
  async completeOperation(
    orderId: string,
    payload: CompleteOperationPayload,
  ): Promise<OrderItem> {
    const response = await apiClient.post<ApiResponse<OrderItem>>(
      `/operational/orders/${orderId}/complete`,
      payload,
    );
    return response.data.data;
  },
};
