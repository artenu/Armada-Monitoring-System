import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { CancelOrderPayload, OrderItem } from "@/types";
import type {
  OperationalUpdatePayload,
  UpdateDsrDocsPayload,
  UpdateOrderPositionPayload,
} from "@/types/Operational/operationalTypes";

export interface CompleteOperationFleetPairPayload {
  barge: string;
  tugBoat: string;
  /** null = dikosongkan (hanya RKBM) */
  finalDsr: number | null;
  finalDsrDocUrl?: string;
  finalDsrDocName?: string;
}

export interface CompleteOperationPayload {
  completeDate: string;
  finalDsr?: number;
  isBongkar?: boolean;
  fleetPairs?: CompleteOperationFleetPairPayload[];
}

export const operationalService = {
  // 1. Ambil Order yang masuk ke pipeline Operasional
  async getOperationalOrders(): Promise<OrderItem[]> {
    const response = await apiClient.get<ApiResponse<OrderItem[]>>(
      "/operational/orders",
    );
    return response.data.data;
  },

  // 2. Simpan Perizinan RKBM, Jadwal, & Checklist Dokumen Ops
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

  // 2b. Update Lokasi Armada dari Dashboard / Tracking Lokasi
  async updateOrderPosition(
    orderId: string,
    payload: UpdateOrderPositionPayload,
  ): Promise<OrderItem> {
    const response = await apiClient.put<ApiResponse<OrderItem>>(
      `/operational/orders/${orderId}/position`,
      payload,
    );
    return response.data.data;
  },

  // 2c. Lengkapi Dokumen DSR per Pasangan Armada setelah Selesai Muat/Bongkar
  async updateDsrDocs(
    orderId: string,
    payload: UpdateDsrDocsPayload,
  ): Promise<OrderItem> {
    const response = await apiClient.put<ApiResponse<OrderItem>>(
      `/operational/orders/${orderId}/dsr-docs`,
      payload,
    );
    return response.data.data;
  },

  // 4. Batalkan order (sebelum tahap Finance) dengan kategori + keterangan
  async cancelOrder(
    orderId: string,
    payload: CancelOrderPayload,
  ): Promise<OrderItem> {
    const response = await apiClient.post<ApiResponse<OrderItem>>(
      `/operational/orders/${orderId}/cancel`,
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
