import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { RevenueAnalytics, RevenueQuery } from "@/types";

export const analyticsService = {
  /** Rekap pendapatan; tahun kosong = tahun berjalan, bulan kosong = setahun */
  async getRevenue(query: RevenueQuery): Promise<RevenueAnalytics> {
    const response = await apiClient.get<ApiResponse<RevenueAnalytics>>(
      "/analytics/revenue",
      { params: query },
    );
    return response.data.data;
  },
};
