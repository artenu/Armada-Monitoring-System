import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { OrderTimelineEntry } from "@/types/dashboard/dashboardTypes";

export const dashboardService = {
  /** Riwayat kejadian order (audit log order + invoice-nya), urut dari yang paling awal */
  async getOrderTimeline(orderId: string): Promise<OrderTimelineEntry[]> {
    const response = await apiClient.get<ApiResponse<OrderTimelineEntry[]>>(
      `/orders/${encodeURIComponent(orderId)}/timeline`,
    );
    return response.data.data;
  },
};
